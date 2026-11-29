import { createClient } from '@supabase/supabase-js'
import { describe, expect, it } from 'vitest'

const runtimeEnv = (globalThis as typeof globalThis & {
  process?: { env?: Record<string, string | undefined> }
}).process?.env ?? {}

const environmentKeys = [
  'RLS_TEST_SUPABASE_URL',
  'RLS_TEST_SUPABASE_PUBLIC_KEY',
  'RLS_TEST_USER_A_EMAIL',
  'RLS_TEST_USER_A_PASSWORD',
  'RLS_TEST_USER_B_EMAIL',
  'RLS_TEST_USER_B_PASSWORD',
] as const

const providedValues = environmentKeys.map((key) => runtimeEnv[key])
const hasAnyConfiguration = providedValues.some(Boolean)
const isConfirmedIsolatedProject = runtimeEnv.RLS_TEST_CONFIRM_ISOLATED_PROJECT === 'YES'

if (hasAnyConfiguration && (!providedValues.every(Boolean) || !isConfirmedIsolatedProject)) {
  throw new Error(
    'RLS integration tests require all RLS_TEST_* credentials and RLS_TEST_CONFIRM_ISOLATED_PROJECT=YES.',
  )
}

function requiredTestEnv(key: typeof environmentKeys[number]): string {
  const value = runtimeEnv[key]
  if (!value) throw new Error(`Missing required RLS test variable: ${key}.`)
  return value
}

const rlsTestConfig = hasAnyConfiguration
  ? {
      url: requiredTestEnv('RLS_TEST_SUPABASE_URL'),
      publicKey: requiredTestEnv('RLS_TEST_SUPABASE_PUBLIC_KEY'),
      userAEmail: requiredTestEnv('RLS_TEST_USER_A_EMAIL'),
      userAPassword: requiredTestEnv('RLS_TEST_USER_A_PASSWORD'),
      userBEmail: requiredTestEnv('RLS_TEST_USER_B_EMAIL'),
      userBPassword: requiredTestEnv('RLS_TEST_USER_B_PASSWORD'),
    }
  : null

function getJwtRole(key: string): string | null {
  const encodedPayload = key.split('.')[1]
  if (!encodedPayload) return null
  const base64 = encodedPayload.replace(/-/g, '+').replace(/_/g, '/')
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')
  const payload: unknown = JSON.parse(atob(padded))
  if (typeof payload !== 'object' || payload === null || !('role' in payload)) return null
  return typeof payload.role === 'string' ? payload.role : null
}

const rlsDescribe = rlsTestConfig ? describe : describe.skip

rlsDescribe('RLS isolation with two authenticated public-key clients', () => {
  it('isolates rows and associations across both users without an administrative key', async () => {
    if (!rlsTestConfig) throw new Error('RLS integration test configuration is missing.')
    const { url, publicKey, userAEmail, userAPassword, userBEmail, userBPassword } = rlsTestConfig
    const jwtRole = getJwtRole(publicKey)
    if (publicKey.startsWith('sb_secret_') || (jwtRole !== null && jwtRole !== 'anon')) {
      throw new Error('RLS integration tests accept only a publishable or anon public key.')
    }
    if (!publicKey.startsWith('sb_publishable_') && jwtRole !== 'anon') {
      throw new Error('RLS integration tests require a publishable or anon public key.')
    }

    const options = {
      auth: {
        autoRefreshToken: false,
        detectSessionInUrl: false,
        persistSession: false,
      },
    }
    const clientA = createClient(url, publicKey, options)
    const clientB = createClient(url, publicKey, options)
    const anonymousClient = createClient(url, publicKey, options)
    let projectAId: string | undefined
    let projectBId: string | undefined
    let testFailed = false
    let testError: unknown
    let cleanupFailed = false
    const suffix = `${Date.now()}-${Math.random().toString(36).slice(2)}`
    const projectAName = `__rls_test_A_${suffix}`
    const projectBName = `__rls_test_B_${suffix}`
    const taskAName = `__rls_test_task_A_${suffix}`
    const taskBName = `__rls_test_task_B_${suffix}`
    const activityADescription = `__rls_test_activity_A_${suffix}`
    const activityBDescription = `__rls_test_activity_B_${suffix}`

    try {
      const anonymousProjects = await anonymousClient.from('projects').select('id').limit(1)
      expect(anonymousProjects.error).not.toBeNull()

      const [signInA, signInB] = await Promise.all([
        clientA.auth.signInWithPassword({ email: userAEmail, password: userAPassword }),
        clientB.auth.signInWithPassword({ email: userBEmail, password: userBPassword }),
      ])
      expect(signInA.error).toBeNull()
      expect(signInB.error).toBeNull()
      if (!signInA.data.user || !signInB.data.user) {
        throw new Error('Both isolated RLS test accounts must authenticate.')
      }
      expect(signInA.data.user.id).not.toBe(signInB.data.user.id)

      const userAId = signInA.data.user.id
      const userBId = signInB.data.user.id
      const projectAInsert = await clientA.from('projects').insert({
        owner_id: userAId,
        name: projectAName,
        category: 'academic',
        priority: 'medium',
        status: 'active',
      }).select('id, name').single()
      expect(projectAInsert.error).toBeNull()
      if (!projectAInsert.data) throw new Error('Could not create the isolated user A fixture.')
      projectAId = projectAInsert.data.id

      const projectBInsert = await clientB.from('projects').insert({
        owner_id: userBId,
        name: projectBName,
        category: 'academic',
        priority: 'medium',
        status: 'active',
      }).select('id, name').single()
      expect(projectBInsert.error).toBeNull()
      if (!projectBInsert.data) throw new Error('Could not create the isolated user B fixture.')
      projectBId = projectBInsert.data.id

      const taskAInsert = await clientA.from('tasks').insert({
        owner_id: userAId,
        project_id: projectAId,
        title: taskAName,
        priority: 'medium',
        status: 'pending',
      }).select('id').single()
      expect(taskAInsert.error).toBeNull()
      if (!taskAInsert.data) throw new Error('Could not create the isolated user A task fixture.')

      const taskBInsert = await clientB.from('tasks').insert({
        owner_id: userBId,
        project_id: projectBId,
        title: taskBName,
        priority: 'medium',
        status: 'pending',
      }).select('id').single()
      expect(taskBInsert.error).toBeNull()
      if (!taskBInsert.data) throw new Error('Could not create the isolated user B task fixture.')

      const activityAInsert = await clientA.from('activity_logs').insert({
        owner_id: userAId,
        project_id: projectAId,
        task_id: taskAInsert.data.id,
        event_type: 'rls_integration_test',
        description: activityADescription,
      }).select('id').single()
      expect(activityAInsert.error).toBeNull()
      if (!activityAInsert.data) throw new Error('Could not create the isolated user A activity fixture.')

      const activityBInsert = await clientB.from('activity_logs').insert({
        owner_id: userBId,
        project_id: projectBId,
        task_id: taskBInsert.data.id,
        event_type: 'rls_integration_test',
        description: activityBDescription,
      }).select('id').single()
      expect(activityBInsert.error).toBeNull()
      if (!activityBInsert.data) throw new Error('Could not create the isolated user B activity fixture.')

      for (const [client, ownId, foreignId] of [
        [clientA, projectAId, projectBId],
        [clientB, projectBId, projectAId],
      ] as const) {
        const projects = await client.from('projects').select('id').in('id', [ownId, foreignId])
        expect(projects.error).toBeNull()
        expect(projects.data?.map(({ id }) => id)).toEqual([ownId])

        const tasks = await client.from('tasks').select('id').in('id', [
          taskAInsert.data.id,
          taskBInsert.data.id,
        ])
        expect(tasks.error).toBeNull()
        expect(tasks.data?.map(({ id }) => id)).toEqual([
          client === clientA ? taskAInsert.data.id : taskBInsert.data.id,
        ])

        const activities = await client.from('activity_logs').select('id').in('id', [
          activityAInsert.data.id,
          activityBInsert.data.id,
        ])
        expect(activities.error).toBeNull()
        expect(activities.data?.map(({ id }) => id)).toEqual([
          client === clientA ? activityAInsert.data.id : activityBInsert.data.id,
        ])

        const foreignProjectUpdate = await client.from('projects')
          .update({ name: `__rls_test_modified_${suffix}` })
          .eq('id', foreignId)
          .select('id')
        expect(foreignProjectUpdate.error).toBeNull()
        expect(foreignProjectUpdate.data).toEqual([])

        const foreignProjectDelete = await client.from('projects')
          .delete()
          .eq('id', foreignId)
          .select('id')
        expect(foreignProjectDelete.error).toBeNull()
        expect(foreignProjectDelete.data).toEqual([])
      }

      const taskAId = taskAInsert.data.id
      const taskBId = taskBInsert.data.id
      const activityAId = activityAInsert.data.id
      const activityBId = activityBInsert.data.id

      for (const [client, foreignTaskId, foreignActivityId] of [
        [clientA, taskBId, activityBId],
        [clientB, taskAId, activityAId],
      ] as const) {
        const foreignTaskUpdate = await client.from('tasks')
          .update({ title: `__rls_test_modified_${suffix}` })
          .eq('id', foreignTaskId)
          .select('id')
        expect(foreignTaskUpdate.error).toBeNull()
        expect(foreignTaskUpdate.data).toEqual([])

        const foreignTaskDelete = await client.from('tasks')
          .delete()
          .eq('id', foreignTaskId)
          .select('id')
        expect(foreignTaskDelete.error).toBeNull()
        expect(foreignTaskDelete.data).toEqual([])

        const foreignActivityUpdate = await client.from('activity_logs')
          .update({ description: `__rls_test_modified_${suffix}` })
          .eq('id', foreignActivityId)
          .select('id')
        expect(foreignActivityUpdate.error).toBeNull()
        expect(foreignActivityUpdate.data).toEqual([])

        const foreignActivityDelete = await client.from('activity_logs')
          .delete()
          .eq('id', foreignActivityId)
          .select('id')
        expect(foreignActivityDelete.error).toBeNull()
        expect(foreignActivityDelete.data).toEqual([])

        const crossOwnerTask = await client.from('tasks').insert({
          owner_id: client === clientA ? userAId : userBId,
          project_id: client === clientA ? projectBId : projectAId,
          title: `__rls_test_cross_task_${suffix}`,
          priority: 'medium',
          status: 'pending',
        }).select('id')
        expect(crossOwnerTask.error).not.toBeNull()
        expect(crossOwnerTask.data).toBeNull()

        const crossOwnerActivity = await client.from('activity_logs').insert({
          owner_id: client === clientA ? userAId : userBId,
          project_id: client === clientA ? projectBId : projectAId,
          event_type: 'rls_integration_test',
          description: `__rls_test_cross_activity_${suffix}`,
        }).select('id')
        expect(crossOwnerActivity.error).not.toBeNull()
        expect(crossOwnerActivity.data).toBeNull()

        const crossOwnerTaskActivity = await client.from('activity_logs').insert({
          owner_id: client === clientA ? userAId : userBId,
          project_id: client === clientA ? projectAId : projectBId,
          task_id: foreignTaskId,
          event_type: 'rls_integration_test',
          description: `__rls_test_cross_task_activity_${suffix}`,
        }).select('id')
        expect(crossOwnerTaskActivity.error).not.toBeNull()
        expect(crossOwnerTaskActivity.data).toBeNull()
      }

      const [ownedProjectsA, ownedProjectsB, ownedTasksA, ownedTasksB, ownedActivitiesA, ownedActivitiesB] =
        await Promise.all([
          clientA.from('projects').select('name').eq('id', projectAId).single(),
          clientB.from('projects').select('name').eq('id', projectBId).single(),
          clientA.from('tasks').select('title').eq('id', taskAInsert.data.id).single(),
          clientB.from('tasks').select('title').eq('id', taskBInsert.data.id).single(),
          clientA.from('activity_logs').select('description').eq('id', activityAInsert.data.id).single(),
          clientB.from('activity_logs').select('description').eq('id', activityBInsert.data.id).single(),
        ])
      expect(ownedProjectsA.data?.name).toBe(projectAName)
      expect(ownedProjectsB.data?.name).toBe(projectBName)
      expect(ownedTasksA.data?.title).toBe(taskAName)
      expect(ownedTasksB.data?.title).toBe(taskBName)
      expect(ownedActivitiesA.data?.description).toBe(activityADescription)
      expect(ownedActivitiesB.data?.description).toBe(activityBDescription)
    } catch (error) {
      testFailed = true
      testError = error
    } finally {
      if (projectAId) {
        const cleanupA = await clientA.from('projects')
          .delete()
          .eq('id', projectAId)
          .select('id')
        if (cleanupA.error || cleanupA.data?.length !== 1) cleanupFailed = true
      }
      if (projectBId) {
        const cleanupB = await clientB.from('projects')
          .delete()
          .eq('id', projectBId)
          .select('id')
        if (cleanupB.error || cleanupB.data?.length !== 1) cleanupFailed = true
      }
      const signOutResults = await Promise.allSettled([
        clientA.auth.signOut(),
        clientB.auth.signOut(),
      ])
      if (signOutResults.some((result) =>
        result.status === 'rejected' || result.value.error !== null,
      )) {
        cleanupFailed = true
      }
    }

    if (testFailed && cleanupFailed) {
      throw new Error('The RLS test failed and its isolated fixtures could not be fully cleaned up.')
    }
    if (testFailed) throw testError
    if (cleanupFailed) throw new Error('Could not fully clean up the isolated RLS test fixtures.')
  })
})

import {
	type Session,
	type MiddlewareFunction,
	createCookieSessionStorage,
	data,
	createContext,
} from 'react-router'

type SessionData = {
	userId: string
	hostOf: string[]
}

type SessionFlashData = {
	error: string
}

const SESSION_SECRET = process.env.SESSION_SECRET

if (!SESSION_SECRET) {
	throw new Error('SESSION_SECRET must be set')
}

const MAX_RETROS_PER_HOST = 3

const { getSession, commitSession, destroySession } = createCookieSessionStorage<
	SessionData,
	SessionFlashData
>({
	cookie: {
		name: 'rf_session',
		maxAge: 60 * 60 * 24 * 14, // 2 weeks (usual sprint length)
		secrets: [SESSION_SECRET],
		sameSite: 'lax',
		path: '/',
		httpOnly: true,
		secure: process.env.NODE_ENV === 'production',
	},
})

const getUserSession = async (request: Request) => {
	const session = await getSession(request.headers.get('Cookie'))

	const userId = session.get('userId')

	return { session, userId }
}

const ensureUserId = (session: Session<SessionData>) => {
	const existingUserId = session.get('userId')

	if (existingUserId) {
		return existingUserId
	}

	const newUserId = crypto.randomUUID()
	session.set('userId', newUserId)

	return newUserId
}

const isHostOf = (session: Session<SessionData>, retroId: string) => {
	const hostOf = session.get('hostOf') ?? []

	return hostOf.includes(retroId)
}

const addHostOf = (session: Session<SessionData>, retroId: string) => {
	const currentHostOf = session.get('hostOf') ?? []

	const updatedHostOf = [...currentHostOf, retroId].slice(-MAX_RETROS_PER_HOST)

	session.set('hostOf', updatedHostOf)
}

const removeHostOf = (session: Session<SessionData>, retroId: string) => {
	const currentHostOf = session.get('hostOf') ?? []

	if (currentHostOf.includes(retroId)) {
		session.set(
			'hostOf',
			currentHostOf.filter((id) => id !== retroId),
		)
	}
}

const requireHost = (session: Session<SessionData>, retroId: string) => {
	if (!isHostOf(session, retroId)) {
		throw data('Only the host can do this', { status: 403 })
	}
}

const sessionContext = createContext<Session<SessionData>>()

const sessionMiddleware: MiddlewareFunction<Response> = async (
	{ request, context },
	next,
) => {
	const { session } = await getUserSession(request)

	ensureUserId(session)

	context.set(sessionContext, session)

	const response = await next()

	response.headers.append('Set-Cookie', await commitSession(session))

	return response
}

export {
	getUserSession,
	ensureUserId,
	commitSession,
	destroySession,
	addHostOf,
	isHostOf,
	requireHost,
	removeHostOf,
	sessionContext,
	sessionMiddleware,
}

import { z } from 'zod'
import { db } from '~/lib/db.server'
import { Prisma } from '@prisma-client/generated'
import { NotFoundError } from '~/lib/errors'

const addCommentPayloadSchema = z.object({
	comment: z.string().min(1),
	columnId: z.string(),
	userId: z.string(),
})

const editCommentPayloadSchema = z.object({
	commentId: z.string(),
	newText: z.string().min(1),
	userId: z.string(),
})

const deleteCommentPayloadSchema = z.object({
	commentId: z.string(),
	userId: z.string(),
})

type AddCommentPayload = z.infer<typeof addCommentPayloadSchema>
type EditCommentPayload = z.infer<typeof editCommentPayloadSchema>
type DeleteCommentPayload = z.infer<typeof deleteCommentPayloadSchema>

export const addComment = async (payload: AddCommentPayload) => {
	try {
		const parsedPayload = addCommentPayloadSchema.parse(payload)

		await db.comment.create({
			data: {
				text: parsedPayload.comment,
				categoryId: parsedPayload.columnId,
				userId: parsedPayload.userId,
			},
		})
	} catch (error) {
		throw error
	}
}

export const editComment = async (payload: EditCommentPayload) => {
	try {
		const parsedPayload = editCommentPayloadSchema.parse(payload)

		await db.comment.update({
			where: {
				id: parsedPayload.commentId,
				userId: parsedPayload.userId,
			},
			data: {
				text: parsedPayload.newText,
			},
		})
	} catch (error) {
		if (
			error instanceof Prisma.PrismaClientKnownRequestError &&
			error.code === 'P2025'
		) {
			throw new NotFoundError('Comment not found', { cause: error })
		}

		throw error
	}
}

export const deleteComment = async (payload: DeleteCommentPayload) => {
	try {
		const parsedPayload = deleteCommentPayloadSchema.parse(payload)

		await db.comment.delete({
			where: {
				id: parsedPayload.commentId,
				userId: parsedPayload.userId,
			},
		})
	} catch (error) {
		if (
			error instanceof Prisma.PrismaClientKnownRequestError &&
			error.code === 'P2025'
		) {
			throw new NotFoundError('Comment not found', { cause: error })
		}

		throw error
	}
}

export const getCommentsForReview = async ({ retroId }: { retroId: string }) => {
	try {
		const columns = await db.category.findMany({
			where: {
				retroId,
			},
			select: {
				id: true,
			},
		})
		const columnsIds = columns.map((column) => column.id)

		return await db.comment.findMany({
			where: {
				categoryId: { in: columnsIds },
			},
			include: {
				category: {
					select: {
						name: true,
					},
				},
			},
			orderBy: [
				{
					votes: 'desc',
				},
			],
		})
	} catch (error) {
		throw error
	}
}

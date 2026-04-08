import { redirect } from 'next/navigation'
import styles from '../../create/create.module.scss'

type Block = {
  type: string
  children: { type: string; text: string }[]
}

type NewsItem = {
  documentId: string
  slug: string
  Title: string
  content: Block[]
}

async function getNewsItem(slug: string): Promise<NewsItem> {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_STRAPI_URL}/api/newss?filters[slug][$eq]=${slug}&populate=*`
  )
  if (!res.ok) throw new Error('Failed to fetch news item')
  const data = await res.json()
  return data.data[0]
}

function blocksToText(blocks: Block[]): string {
  return blocks
    .map((block) => block.children.map((c) => c.text).join(''))
    .join('\n')
}

export default async function EditNewsPage(props: PageProps<'/news/[slug]/edit'>) {
  const { slug } = await props.params
  const item = await getNewsItem(slug)
  const plainText = blocksToText(item.content)

  async function updateNews(formData: FormData) {
    'use server'
    const documentId = formData.get('documentId') as string
    const title = formData.get('title') as string
    const content = formData.get('content') as string

    const newSlug = title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')

    const blocks = content.split('\n').filter(Boolean).map((line) => ({
      type: 'paragraph',
      children: [{ type: 'text', text: line }],
    }))

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_STRAPI_URL}/api/newss/${documentId}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}`,
        },
        body: JSON.stringify({
          data: { Title: title, slug: newSlug, content: blocks },
        }),
      }
    )

    if (!res.ok) throw new Error('Failed to update news item')
    redirect(`/news/${newSlug}`)
  }

  return (
    <main>
      <h1 className={styles.heading}>Edit news</h1>
      <form action={updateNews} className={styles.form}>
        <input type="hidden" name="documentId" value={item.documentId} />
        <div className={styles.field}>
          <label htmlFor="title">Title</label>
          <input
            id="title"
            name="title"
            type="text"
            required
            minLength={5}
            maxLength={100}
            defaultValue={item.Title}
          />
        </div>
        <div className={styles.field}>
          <label htmlFor="content">Content</label>
          <textarea
            id="content"
            name="content"
            required
            rows={10}
            defaultValue={plainText}
          />
        </div>
        <button type="submit" className={styles.submit}>Save</button>
      </form>
    </main>
  )
}

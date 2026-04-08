import { redirect } from 'next/navigation'
import styles from './create.module.scss'

async function createNews(formData: FormData) {
  'use server'

  console.log('Token present:', !!process.env.STRAPI_API_TOKEN, 'Length:', process.env.STRAPI_API_TOKEN?.length)

  const title = formData.get('title') as string
  const content = formData.get('content') as string

  const slug = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')

  const blocks = content.split('\n').filter(Boolean).map((line) => ({
    type: 'paragraph',
    children: [{ type: 'text', text: line }],
  }))

  const res = await fetch(`${process.env.NEXT_PUBLIC_STRAPI_URL}/api/newss`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}`,
    },
    body: JSON.stringify({
      data: {
        Title: title,
        slug,
        content: blocks,
        publishedAt: new Date().toISOString(),
      },
    }),
  })

  if (!res.ok) {
    const error = await res.json()
    console.error('Strapi error:', JSON.stringify(error, null, 2))
    throw new Error(`Failed to create news item: ${res.status} ${JSON.stringify(error)}`)
  }

  redirect('/')
}

export default function CreateNewsPage() {
  return (
    <main>
      <h1 className={styles.heading}>Create news</h1>
      <form action={createNews} className={styles.form}>
        <div className={styles.field}>
          <label htmlFor="title">Title</label>
          <input id="title" name="title" type="text" required minLength={5} maxLength={100} />
        </div>
        <div className={styles.field}>
          <label htmlFor="content">Content</label>
          <textarea id="content" name="content" required rows={10} />
        </div>
        <button type="submit" className={styles.submit}>Publish</button>
      </form>
    </main>
  )
}

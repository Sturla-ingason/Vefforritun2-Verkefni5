import { BlocksRenderer } from '@strapi/blocks-react-renderer'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import styles from './article.module.scss'

type NewsItem = {
  id: number
  documentId: string
  slug: string
  Title: string
  content: Parameters<typeof BlocksRenderer>[0]['content']
}

async function getNewsItem(slug: string): Promise<NewsItem> {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_STRAPI_URL}/api/newss?filters[slug][$eq]=${slug}&populate=*`
  )
  if (!res.ok) throw new Error('Failed to fetch news item')
  const data = await res.json()
  return data.data[0]
}

export default async function NewsDetailPage(props: PageProps<'/news/[slug]'>) {
  const { slug } = await props.params
  const item = await getNewsItem(slug)

  async function deleteNews(formData: FormData) {
    'use server'
    const documentId = formData.get('documentId') as string
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_STRAPI_URL}/api/newss/${documentId}`,
      {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}` },
      }
    )
    if (!res.ok) throw new Error('Failed to delete news item')
    redirect('/')
  }

  return (
    <main>
      <Link href="/" className={styles.back}>← Back to news</Link>
      <div className={styles.titleRow}>
        <h1 className={styles.title}>{item.Title}</h1>
        <div className={styles.actions}>
          <Link href={`/news/${item.slug}/edit`} className={styles.editBtn}>Edit</Link>
          <form action={deleteNews}>
            <input type="hidden" name="documentId" value={item.documentId} />
            <button type="submit" className={styles.deleteBtn}>Delete</button>
          </form>
        </div>
      </div>
      <div className={styles.content}>
        <BlocksRenderer content={item.content} />
      </div>
      
    </main>
  )
}

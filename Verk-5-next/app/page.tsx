export const dynamic = 'force-dynamic'

import Link from 'next/link'
import styles from './news.module.scss'

type NewsItem = {
  id: number
  slug: string
  Title: string
}

async function getNews(): Promise<NewsItem[]> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_STRAPI_URL}/api/newss?populate=*&sort=createdAt:desc`, { cache: 'no-store' })
    if (!res.ok) return []
    const data = await res.json()
    return data.data ?? []
  } catch {
    return []
  }
}

export default async function Home() {
  const news = await getNews()

  return (
    <main>
      <h1 className={styles.heading}>News</h1>
      {news.length === 0 ? (
        <p>No news available. Strapi may be waking up — refresh in a moment.</p>
      ) : (
        <ul className={styles.list}>
          {news.map((item) => (
            <li key={item.id} className={styles.card}>
              <Link href={`/news/${item.slug}`}>{item.Title}</Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

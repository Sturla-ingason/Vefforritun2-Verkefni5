export const dynamic = 'force-dynamic'

import Link from 'next/link'
import styles from './news.module.scss'

type NewsItem = {
  id: number
  slug: string
  Title: string
}

async function getNews(): Promise<NewsItem[]> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_STRAPI_URL}/api/newss?populate=*&sort=createdAt:desc`)
  if (!res.ok) throw new Error('Failed to fetch news')
  const data = await res.json()
  return data.data
}

export default async function Home() {
  const news = await getNews()

  return (
    <main>
      <h1 className={styles.heading}>News</h1>
      <ul className={styles.list}>
        {news.map((item) => (
          <li key={item.id} className={styles.card}>
            <Link href={`/news/${item.slug}`}>{item.Title}</Link>
          </li>
        ))}
      </ul>
    </main>
  )
}

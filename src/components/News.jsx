

import { useRef, useState } from 'react'
import './swiper.scss'
import { useQuery } from '@tanstack/react-query'

async function fetchArticles(category) {
    const apiKey = import.meta.env.VITE__Api__Key
    if (!apiKey) throw new Error('Missing VITE__Api__key')

    const url = new URL('https://api.nytimes.com/svc/search/v2/articlesearch.json')
    url.searchParams.set('q', 'metro')

    url.searchParams.set('api-key', apiKey)

    const response = await fetch(url)
    if (!response.ok) throw new Error(`NYT request failed: ${response.status}`)

    const data = await response.json()
    return data.response.docs
}



function Swiper({ articles }) {
    const [openArticleUrl, setOpenArticleUrl] = useState(null)
    const [savedArticleUrls, setSavedArticleUrls] = useState(() => new Set())
    const touchStartX = useRef(null)
    const actionWidth = 96

    function handleTouchStart(event) {
        touchStartX.current = event.touches[0].clientX
    }

    function handleTouchEnd(event, articleUrl) {
        if (touchStartX.current === null) return

        const distance = event.changedTouches[0].clientX - touchStartX.current
        touchStartX.current = null

        if (Math.abs(distance) < 50) return

        if (distance < 0) {
            setOpenArticleUrl(articleUrl)
        } else if (openArticleUrl === articleUrl) {
            setOpenArticleUrl(null)
        }
    }

    function handleTouchCancel() {
        touchStartX.current = null
    }

    function toggleSaved(articleUrl) {
        setSavedArticleUrls((savedUrls) => {
            const nextSavedUrls = new Set(savedUrls)
            if (nextSavedUrls.has(articleUrl)) {
                nextSavedUrls.delete(articleUrl)
            } else {
                nextSavedUrls.add(articleUrl)
            }
            return nextSavedUrls
        })
    }

    return (
        <section className="swiper" aria-label="News articles" >
            {articles.map((article) => {
                const imageUrl = article.multimedia?.[0]?.url
                const isOpen = openArticleUrl === article.web_url
                const isSaved = savedArticleUrls.has(article.web_url)

                return (
                    <div className="swiper__item" key={article.web_url}>
                        <button className="swiper__save" type="button" aria-pressed={isSaved}
                            onClick={() => toggleSaved(article.web_url)}>
                            {isSaved ? 'Saved' : 'Save'}
                        </button>
                        <article className="swiper__article" onTouchStart={handleTouchStart}
                            onTouchEnd={(event) => handleTouchEnd(event, article.web_url)}
                            onTouchCancel={handleTouchCancel}
                            style={{
                                transform: isOpen ? `translateX(-${actionWidth}px)` : 'translateX(0)',
                            }}
                        >
                            <div className="swiper__imgWrapper">
                                <img src="{boneImage}" alt="" />
                            </div>

                            <div className="swiper__description">
                                <h2 className="swiper__title">{article.headline.main}</h2>
                                <p>{article.abstract}</p>
                                <a href={article.web_url}>Read article</a>
                            </div>
                        </article>
                    </div>
                )
            })}
        </section>
    )
}




export default function News() {
    const { data: articles, isLoading, error } = useQuery({
        queryKey: ['articles', 'metro'],
        queryFn: fetchArticles,
    })

    if (isLoading) return <p>Loading articles…</p>
    if (error) return <p>{error.message}</p>

    return <Swiper articles={articles} />
}
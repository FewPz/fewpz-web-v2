import { createFileRoute } from '@tanstack/react-router'
import { blogPostHead } from '@/lib/seo'
import BlogPostLayout from '@/components/blog/BlogPostLayout'
import { getBlogPost, postLocale } from '@/lib/blog-posts'
import { useI18n } from '@/lib/i18n'
import PaperHotSwapEn from './-en'
import PaperHotSwapTh from './-th'

export const Route = createFileRoute('/blogs/papermc-hotswap/')({
  head: () => blogPostHead('/blogs/papermc-hotswap'),
  component: PaperHotSwapPost,
})

function PaperHotSwapPost() {
  const { locale } = useI18n()
  const lang = postLocale(getBlogPost('/blogs/papermc-hotswap'), locale)
  return (
    <BlogPostLayout post="/blogs/papermc-hotswap">{lang === 'th' ? <PaperHotSwapTh /> : <PaperHotSwapEn />}</BlogPostLayout>
  )
}

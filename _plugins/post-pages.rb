# Builds the /posts/ list, 10 posts per page: /posts/, /posts/2/, /posts/3/ ...
module PaperBlog
  class PostPages < Jekyll::Generator
    PER_PAGE = 10

    def generate(site)
      posts = site.posts.docs.reject { |post| post.data['hidden'] }.reverse
      total = [(posts.size.to_f / PER_PAGE).ceil, 1].max
      (1..total).each do |number|
        dir = number == 1 ? 'posts' : "posts/#{number}"
        page = Jekyll::PageWithoutAFile.new(site, site.source, dir, 'index.html')
        page.content = ''
        page.data.merge!(
          'layout' => 'posts', 'title' => 'Posts', 'nav' => 'posts',
          'page_number' => number, 'page_total' => total,
          'page_posts' => posts[(number - 1) * PER_PAGE, PER_PAGE] || [],
          'sitemap' => number == 1
        )
        site.pages << page
      end
    end
  end
end

// Giscus supplies the exact discussion URL after resolving the post or memo.
// GitHub handles sign-in, per-comment permissions and deletion confirmation.
;(() => {
  const links = new WeakMap()

  window.addEventListener('message', event => {
    const message = event.data?.giscus
    if (event.origin !== 'https://giscus.app' || (!message?.discussion && !message?.signOut)) return

    const frame = Array.from(document.querySelectorAll('iframe.giscus-frame'))
      .find(frame => frame.contentWindow === event.source)
    if (!frame) return

    let link = links.get(frame)
    const login = message.viewer?.login
    // Anonymous Giscus reads can report the GitHub App's bot as the viewer.
    if (message.signOut || typeof login !== 'string' || !login || login.endsWith('[bot]')) {
      if (link) link.hidden = true
      return
    }

    const url = message.discussion.url
    const widget = new URL(frame.src)
    const repo = widget.searchParams.get('repo')
    const prefix = 'https://github.com/' + repo + '/discussions/'
    if (widget.origin !== event.origin || !repo || typeof url !== 'string' || !url.startsWith(prefix) ||
        !/^[1-9]\d*$/.test(url.slice(prefix.length))) return

    if (!link) {
      link = document.createElement('a')
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
      frame.before(link)
      links.set(frame, link)
    }
    const isOwner = login.toLowerCase() === repo.split('/')[0].toLowerCase()
    link.textContent = isOwner ? '管理此讨论的全部评论' : '删除我在此讨论的评论'
    link.title = isOwner ? '在 GitHub 打开任意评论或回复的「…」菜单，选择 Delete'
      : '使用发表评论时的 GitHub 账号，打开自己评论或回复的「…」菜单，选择 Delete'
    link.href = url
    link.hidden = false
  })
})()

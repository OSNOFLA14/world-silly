// WorldOS-ST E3.2 - Instagram
// Presentacion independiente de publicaciones.

export function renderInstagramPostE32({app,post,page,v,author,authorBtn,date,like,reply,dm,pending,avatar44,handle44,button44,comments44,h43}){
// E32 ARTICLE BEGIN
return `<article class="wos-ig40">
            <header>
                ${avatar44(author)}
                ${authorBtn}
                <small>${h43(date)}</small>
            </header>

            <div class="wos-igimg40">${h43(post.emoji||'📷')}</div>

            <div class="wos-igbar40">
                ${like}${reply}${dm}
            </div>

            <div class="wos-iglikes40">${post.count} Me gusta</div>

            <p class="wos-igcap40">
                <b>${h43(author)}</b> ${h43(post.text)}
            </p>

            ${pending}

            ${page.post===post.id
                ?comments44(app,post)
                :`<div class="wos-igcom40">
                    ${post.comments.slice(-2).map(c=>
                        `<p><b>${h43(c.author)}</b> ${h43(c.text)}</p>`
                    ).join('')}
                    ${button44('expand','Ver comentarios',post.id,'wos-back40')}
                </div>`}
        </article>`;
// E32 ARTICLE END
}

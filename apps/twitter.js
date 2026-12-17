// WorldOS-ST E3.2 - Twitter
// Presentacion independiente de publicaciones.

export function renderTwitterPostE32({app,post,page,v,author,authorBtn,date,like,reply,dm,pending,avatar44,handle44,button44,comments44,h43}){
// E32 ARTICLE BEGIN
return `<article class="wos-x40">
        ${avatar44(author)}
        <div>
            <header>
                ${authorBtn}
                <small>${h43(handle44(author))} · ${h43(date)}</small>
            </header>

            ${post.topic?`<small class="wos-xtag40">#${h43(post.topic)}</small>`:''}

            <p>${h43(post.text)}</p>

            <div class="wos-xact40">
                ${reply}${like}${dm}
            </div>

            ${pending}
            ${page.post===post.id?comments44(app,post):''}
        </div>
    </article>`;
// E32 ARTICLE END
}

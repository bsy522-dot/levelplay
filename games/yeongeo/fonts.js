// 글꼴이 다 온 뒤에 간판을 그린다(간판 글씨가 기본 글꼴로 굳지 않게). 2.5초 넘게 걸리면 그냥 간다
await Promise.race([Promise.all([document.fonts.load('900 40px BB'), document.fonts.load('600 16px SB')]), new Promise(r => setTimeout(r, 2500))]).catch(() => { });

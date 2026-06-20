console.log("let's write some java script")
let currentSong = new Audio() ; 
let songs ;
let currFolder ;

function formatTime(totalSeconds) {
  const seconds = Math.floor(totalSeconds);   // ensures no decimals
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

async function getSongs(folder){ 
    currFolder = folder ; 
    // let a = await fetch("http://127.0.0.1:5500/HTML/project-spotify/songs/") ;
    let a = await fetch(`http://127.0.0.1:5500/${folder}/`) ; 
    let response = await a.text() ;
    let div = document.createElement("div") ;
    div.innerHTML = response ;
    let as = div.getElementsByTagName("a") ;
    songs = [] ;

    let sp = folder.slice(folder.length - 10) ;
    // console.log(sp) ;

    for(let i = 0 ; i < as.length ; i++){
        const element = as[i] ;
        if(element.href.endsWith(".mp3")){
            // songs.push(element.href.split("/songs/")[1]) ; // `${folder.split}`
            // songs.push(element.href.split(`${folder}`)[1]) ;
            songs.push(element.href.split(sp+"/")[1]) ;  
        }
    }
    // show all the songs in the playlist
    let sonUL = document.querySelector(".songList").getElementsByTagName("ul")[0] ;
    sonUL.innerHTML = "" ;
    for (const song of songs) {
        sonUL.innerHTML = sonUL.innerHTML + `<li> 
                                            <img class="invert" style="width: 28px; height: 28px;" src="./images/music.svg" alt="music">
                                            <div class="info">
                                                <div>${song.replaceAll("%20" , " ")}</div>
                                                <div>UV</div>
                                            </div> 
                                            <div class="playNow">
                                                <span>Play Now</span>
                                                <img class="invert" style="width: 28px; height: 28px;" src="./images/play-button-playbar.svg" alt="">
                                            </div>
                                        </li>`

    }

    // attach an event listner to each song
    Array.from(document.querySelector(".songList").getElementsByTagName("li")).forEach(e => {
        e.addEventListener("click" , element => {
            // console.log(e.querySelector(".info").firstElementChild.innerHTML) ;
            playMusic(e.querySelector(".info").firstElementChild.innerHTML.trim())
        })
    })

    return songs ;
}

const playMusic = (track , pause = false)=> {
    currentSong.src = `http://127.0.0.1:5500/${currFolder}/` + track ; 
    // console.log(currentSong.src) ;
    if(!pause){
        currentSong.play() ;
        play.src = "./images/pause.svg" ;
    }
    document.querySelector(".songInfo").innerHTML = decodeURI(track) ;
    document.querySelector(".songTime").innerHTML = "00:00 / 00:00" ;
}

async function displayAlbums() {
    let a = await fetch(`http://127.0.0.1:5500/HTML/project-spotify/songs/`) ;
    let response = await a.text() ;
    let div = document.createElement("div") ;
    div.innerHTML = response ;
    let anchors = div.getElementsByTagName("a") ;
    let cardContainer = document.querySelector(".cardContainer") ;
    let array = Array.from(anchors)
    // console.log(array) ;

    for(let i = 0 ; i < array.length ; i++){
        const e = array[i] ;
        e.href += "/" ;
        if(!e.href.endsWith("/songs/") && e.href.includes("/songs")){
            let folder = e.href.split("/").slice(-2)[0] ;
            // get the metadata of the folder
            let a = await fetch(`http://127.0.0.1:5500/HTML/project-spotify/songs/${folder}/info.json`) ;
            let response = await a.json() ;
            // console.log(response) ;
            cardContainer.insertAdjacentHTML("beforeend", `
                <div class="card" data-folder="${folder}">
                    <div class="play">
                        <img src="./images/play.svg" alt="play">
                </div>
                <img src="./songs/${folder}/cover.jpeg" alt="">    
                <h2>${response.title}</h2>
                <p>${response.description}</p>
                </div>`);

        }
    }
    // console.log(songs)
    // load the playlist when card is clicked
    Array.from(document.getElementsByClassName("card")).forEach( e => {
        e.addEventListener("click" , async item => {
            songs = await getSongs(`HTML/project-spotify/songs/${item.currentTarget.dataset.folder}`)
            // console.log("songs/" + item.currentTarget.dataset.folder) ;
            // playMusic(songs[0]) ;
            console.log(songs[0]) ;
        })
    })

}

async function main(){
    songs = await getSongs("/HTML/project-spotify/songs/ncs") ;
    playMusic(songs[0] , true) ;

    // display all albums on the page
    displayAlbums()

    // Attach an event listener to play, next and previous
    play.addEventListener("click" , () => {
        if(currentSong.paused){
            currentSong.play() ;
            play.src = "./images/pause.svg" ;
        } else {
            currentSong.pause() ;
            play.src = "./images/play.svg" ;
        }
    })

    // Listen for timeupdate event
    currentSong.addEventListener("timeupdate" , () => {
        // console.log(currentSong.currentTime , currentSong.duration) ;
        document.querySelector(".songTime").innerHTML = `${formatTime(currentSong.currentTime)} / ${formatTime(currentSong.duration)}` ;
        document.querySelector(".circle").style.left = (currentSong.currentTime / currentSong.duration) * 100 + "%" ;
    })

    // event listener to seekbar
    document.querySelector(".seekbar").addEventListener("click" , e => {
        let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100 
        document.querySelector(".circle").style.left = percent + "%" ;
        currentSong.currentTime = (currentSong.duration * percent) / 100 ;
    })

    // add an event listner to hamburger
    document.querySelector(".hamburger").addEventListener("click" , e => {
        document.querySelector(".left").style.left = 0 ;
        // document.querySelector(".left").style.width = "100px" ;
    })

    //add an event listner to close button
    document.querySelector(".close").addEventListener("click" , () => {
        document.querySelector(".left").style.left = "-120%"
    })

    //add an event listner to previous and next
    previous.addEventListener("click" , () => { 
        // console.log() ;
        // let index = songs.indexOf(currentSong.src.split(`songs/${folder}/`).slice(-1)[0])
        let index = songs.indexOf(currentSong.src.split(`${currFolder}/`)[1])
        // console.log(index) ;
        if(index-1 >= 0){
            playMusic(songs[index-1]) ;
        }
    })

    next.addEventListener("click" , () => {
        let index = songs.indexOf(currentSong.src.split(`${currFolder}/`)[1]) ;
        // let index = songs.indexOf(currentSong.src.split(`songs/${currFolder}/`).slice(-1)[0]) ;
        // console.log(songs) ;
        console.log(songs.indexOf(currentSong.src.split(`${currFolder}/`)[1])) ;
        if(index+1 < songs.length){
            playMusic(songs[index+1]) ;
        }
    })

    // add an event to volume range
    document.querySelector(".volume").getElementsByTagName("input")[0].addEventListener("change" , (e) => {
        // console.log(e , e.target , e.target.value) ;
        currentSong.volume = e.target.value / 100 ;
    })

    // Add event listener to mute the track
    document.querySelector(".volume>img").addEventListener("click" , e => {
        if(e.target.src.includes("volume-max.svg")){
            e.target.src = e.target.src.replace("volume-max.svg" , "volume-xmark.svg") ;
            currentSong.volume = 0 ;
            document.querySelector(".volume").getElementsByTagName("input")[0].value = 0 ;
        } else {
            e.target.src = e.target.src.replace("volume-xmark.svg" , "volume-max.svg") ;
            currentSong.volume = 0.2 ;
            document.querySelector(".volume").getElementsByTagName("input")[0].value = 20 ;
        }
    })
}
main()
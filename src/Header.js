import React from 'react'

function Header() {
  return (
    <header>
        <div className="header_container _container">
          <div className="header_line _line">
            <div className="header_logo _header_logo">
              <img
                src="images/Logo.jpg"
                className="header-logo-company"
                alt="Лого Рунател Эко"
              />
            </div>

            <div className="header-menu">
              
              <ul className="header_list">
                <li className="menu-item">
                  <a href=".\" className="list-item" >ГОЛОВНА</a>
                </li>
                <li className="menu-item">
                  <a className="list-item" href="./about.html"
                    >ПРО КОМПАНІЮ</a
                  >
                </li>
                <li className="menu-item">
                  <a
                    className="list-item"
                    href="https://runateleco.com.ua"
                    >НАШ САЙТ</a
                  >
                </li>
                <li className="menu-item">
                  <a
                    className="list-item"
                    id="list-item"
                    href="./contact.html"
                    >КОНТАКТИ</a
                  >
                </li>
                <li className="menu-item">
                  <a
                    className="list-item"
                    id="list-item"
                    href="#!"
                    ><div class="double position"><div class='double1'>АРХІВ</div><div class="double2">РОЗРАХУНКІВ</div></div></a
                  >
                </li>
              </ul>
            </div>
            
            <div className="_correction">
              <div className="header_phones">
                <div className="header_phones-container">
                  <div className="header_logo-phone">
                    <img
                      src="images/logo_phone.png"
                      alt="logo phone"
                      className="header-logo-phone"
                    />
                  </div>
                  <div className="header_phones-holder">
                    <div className="_number number_1" id="number1">
                      <a className="_num" href="tel:380503400975">+380 50 340-09-75</a>
                    </div>
                    <div className="_number number_2" id="number2">
                      <a className="_num" href="tel:380503623834">+380 50 362-38-34</a>
                    </div>
                  </div>
                </div>
              </div>

              <div className="header_nets">
                <div className="header_facebook-block">
                  <div className="header_facebook-logo">
                    <a
                      href="https://www.facebook.com/unisol2007"
                    >
                      <img
                        className="header-logo-facebook"
                        src="images/logo_facebook.png"
                        alt="Logo Facebook"
                    /></a>
                  </div>
                  
                </div>
                <div className="header_youtube-block">
                  <div className="header_youtube-logo">
                    <a
                      href="https://www.youtube.com/@kihon100/videos"
                      ><img
                        className="header-logo-youtube"
                        src="images/logo_youtube3.png"
                        alt="Logo YOUTUBE"
                    /></a>
                  </div>
                  
                </div>
              </div>
            </div>
          </div>
        </div>

    </header>
  )
}

export default Header
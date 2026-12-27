

/* ===== count=50 in=HEAD  ===== */
window.dataLayer = window.dataLayer || [];
	  function gtag(){dataLayer.push(arguments);}
	  gtag('consent', 'default', {
	    ad_storage: 'granted',
	    ad_user_data: 'granted',
	    ad_personalization: 'granted',
	    analytics_storage: 'granted',
	    functionality_storage: 'granted',
	    personalization_storage: 'granted',
	    security_storage: 'granted',
	    wait_for_update: 2000
	  });
	  gtag('set', 'ads_data_redaction', true);
	  gtag('set', 'url_passthrough', true);

/* ===== count=50 in=HEAD  ===== */
window.dataLayer = window.dataLayer || [];
	  function gtag(){dataLayer.push(arguments);}
	  gtag('js', new Date());
	  gtag('config', 'AW-10786136538');

/* ===== count=50 in=HEAD  ===== */
(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-5THKF8Z');

/* ===== count=50 in=HEAD  ===== */
jQuery(document).ready(function($) {
    $('.expandable-search-bar .elementor-search-form input[type="search"]').focus(function() {
        $(this).closest('.expandable-search-bar').find('.elementor-search-form').addClass('expand');
    });

    $(document).on('click', function(e) {
        if (!$(e.target).closest('.expandable-search-bar').length) {
            $('.expandable-search-bar .elementor-search-form').removeClass('expand');
        }
    });
});

/* ===== count=50 in=HEAD  ===== */
jQuery(document).ready(function($) {
    $('.custom-search-bar .elementor-search-form input[type="search"]').focus(function() {
        $(this).closest('.custom-search-bar').find('.elementor-search-form').addClass('expand');
    });

    $(document).on('click', function(e) {
        if (!$(e.target).closest('.custom-search-bar').length) {
            $('.custom-search-bar .elementor-search-form').removeClass('expand');
        }
    });
});

/* ===== count=50 in=HEAD  ===== */
jQuery(function ($) {
    $(document).on('click', 'a[href^="#"]', function (e) {
        var targetId = $(this).attr('href');

        // ignore empty anchors like href="#"
        if (!targetId || targetId === '#') return;

        var $target = $(targetId);
        if (!$target.length) return;

        e.preventDefault();

        // fixed header height
        var headerHeight = $('.header-23').outerHeight() || 0;

        // stop 50px before the section
        var extraOffset = 50;

        // if the target is the top of the page, ensure it scrolls to the top
        var scrollPosition = (targetId === '#') ? 0 : $target.offset().top - headerHeight - extraOffset;

        $('html, body').stop().animate({
            scrollTop: scrollPosition
        }, 500);
    });

    // Detect scroll and toggle class for sticky header visibility
    $(window).on('scroll', function () {
        var scrollPosition = $(this).scrollTop();
        var header = $('.header-23');

        if (scrollPosition > 0) {
            // Show the header when scrolling down
            header.addClass('is-sticky');
        } else {
            // Hide the header when scrolling to the top
            header.removeClass('is-sticky');
        }
    });

    // On page load, check scroll position and ensure visibility
    if ($(window).scrollTop() > 0) {
        $('.header-23').addClass('is-sticky');
    } else {
        $('.header-23').removeClass('is-sticky');
    }
});

/* ===== count=50 in=HEAD  ===== */
document.addEventListener('DOMContentLoaded', function() {
    const button = document.querySelector('.no-after');
    if (button) {
        // Remove all event listeners from the button
        const newButton = button.cloneNode(true);
        button.parentNode.replaceChild(newButton, button);
    }
});

/* ===== count=50 in=HEAD  ===== */
// Function to detect mobile devices
  /*  function isMobileDevice() {
        return ('ontouchstart' in window || navigator.maxTouchPoints);
    }

    const disableScroll = () => {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;

        window.onscroll = function() {
            window.scrollTo(scrollLeft, scrollTop);
        };
    };

    const enableScroll = () => {
        window.onscroll = null;
    };

    document.addEventListener("DOMContentLoaded", function() {
        const popupButtons = document.querySelectorAll('.showpopup, .triggerModal, .customTriggerPopup, .toggle-icon-button');

        popupButtons.forEach(button => {
            button.addEventListener(isMobileDevice() ? 'touchstart' : 'mouseenter', function() {
                disableScroll();
            });

            button.addEventListener(isMobileDevice() ? 'touchend' : 'mouseleave', function() {
                enableScroll();
            });

            // If popups need to maintain scroll lock while open and should re-enable when not active
            const relatedPopup = document.querySelector('#' + this.getAttribute('data-popup-target'));
            if (relatedPopup) {
                relatedPopup.addEventListener('mouseleave', function() {
                    enableScroll();
                });
                if (isMobileDevice()) {
                    relatedPopup.addEventListener('touchend', function() {
                        enableScroll();
                    });
                }
            }
        });
    });

/* ===== count=50 in=HEAD  ===== */
/*document.addEventListener("DOMContentLoaded", function() {
    // Function to detect mobile devices
    function isMobileDevice() {
        return ('ontouchstart' in window || navigator.maxTouchPoints);
    }

    const disableScroll = () => {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;

        window.onscroll = function() {
            window.scrollTo(scrollLeft, scrollTop);
        };
    };

    const enableScroll = () => {
        window.onscroll = null;
    };

    const popupButtons = document.querySelectorAll('.showpopup, .triggerModal, .customTriggerPopup, .toggle-icon-button');

    popupButtons.forEach(button => {
        button.addEventListener(isMobileDevice() ? 'touchstart' : 'mouseenter', function() {
            disableScroll();
        });

        button.addEventListener(isMobileDevice() ? 'touchend' : 'mouseleave', function() {
            enableScroll();
        });

        // If popups need to maintain scroll lock while open and should re-enable when not active
        const relatedPopup = document.querySelector('#' + this.getAttribute('data-popup-target'));
        if (relatedPopup) {
            relatedPopup.addEventListener('mouseleave', function() {
                enableScroll();
            });
            if (isMobileDevice()) {
                relatedPopup.addEventListener('touchend', function() {
                    enableScroll();
                });
            }
        }
    });
});

/* ===== count=50 in=HEAD  ===== */
// Function to capture UTM parameters and store them in sessionStorage
function captureUTMParameters() {
    const urlParams = new URLSearchParams(window.location.search);
    const utm_source = urlParams.get('utm_source');
    const utm_medium = urlParams.get('utm_medium');
    const utm_campaign = urlParams.get('utm_campaign');
    
    if (utm_source) sessionStorage.setItem('utm_source', utm_source);
    if (utm_medium) sessionStorage.setItem('utm_medium', utm_medium);
    if (utm_campaign) sessionStorage.setItem('utm_campaign', utm_campaign);
}

captureUTMParameters();  // Capture UTM parameters on page load

/* ===== count=50 in=HEAD  ===== */
document.addEventListener("DOMContentLoaded", function() {
    // Function to detect mobile devices
    function isMobileDevice() {
        return ('ontouchstart' in window || navigator.maxTouchPoints);
    }

    const disableScroll = () => {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;

        window.onscroll = function() {
            window.scrollTo(scrollLeft, scrollTop);
        };
    };

    const enableScroll = () => {
        window.onscroll = null;
    };

    const popupButtons = document.querySelectorAll('.showpopup, .triggerModal, .customTriggerPopup, .toggle-icon-button');

    popupButtons.forEach(button => {
        // Common function to handle opening of popup
        function handlePopupOpen() {
            disableScroll();  // Disable scrolling when any popup is triggered
            // Ensure the function does not interfere with normal page load behaviors
            setTimeout(() => {
                window.scrollTo(0, scrollTop);
            }, 100);  // Delay to allow for popup animation
        }

        button.addEventListener(isMobileDevice() ? 'touchstart' : 'mouseenter', handlePopupOpen);

        button.addEventListener(isMobileDevice() ? 'touchend' : 'mouseleave', function() {
            enableScroll();  // Re-enable scrolling when the popup is no longer active
        });

        // Handle the popup element itself, if needed
        const relatedPopup = document.querySelector('#' + button.getAttribute('data-popup-target'));
        if (relatedPopup) {
            relatedPopup.addEventListener('mouseleave', function() {
                enableScroll();
            });
            if (isMobileDevice()) {
                relatedPopup.addEventListener('touchend', function() {
                    enableScroll();
                });
            }
        }
    });
});

/* ===== count=50 in=DIV header ===== */
document.addEventListener('DOMContentLoaded', function() { 
    let popupTimeout; 
    let activePopupId = null; 
 
    function showPopup(button, popupId) { 
        clearTimeout(popupTimeout); 

        if (activePopupId) { 
            // Close the current active popup and reset its styles 
            closeAndResetCurrentPopup(); 
        } 

        activePopupId = popupId; 
        elementorProFrontend.modules.popup.showPopup({ id: popupId }); 
        applyStyles(button, true); 
    } 
 
    function closeAndResetCurrentPopup() { 
        if (activePopupId) { 
            jQuery('#elementor-popup-modal-' + activePopupId + ' .dialog-close-button').click(); 

            let currentButton = document.querySelector(
                '[data-popup-id="' + activePopupId + '"]'
            ); 

            if (currentButton) { 
                resetStyles(currentButton); 
            } 

            activePopupId = null; 
        } 
    } 
 
    function applyStyles(button, isOpen) { 
        const transformValue = isOpen ? 'rotate(-180deg)' : 'rotate(0deg)'; 
        const backgroundColor = isOpen ? '#E8EAFA' : ''; 
        const borderRadius = isOpen ? '5px' : ''; 

        button.querySelector('.elementor-button-icon').style.transform = transformValue; 
        button.style.backgroundColor = backgroundColor; 
        button.style.borderRadius = borderRadius; 
    } 
 
    function resetStyles(button) { 
        button.querySelector('.elementor-button-icon').style.transform = 'rotate(0deg)'; 
        button.style.backgroundColor = ''; 
        button.style.borderRadius = ''; 
    } 
 
    function setupPopupInteraction(selector, popupIds) { 
        let elements = document.querySelectorAll(selector); 

        elements.forEach((element, index) => { 
            // Use data attribute to store popup id for later reference 
            element.setAttribute('data-popup-id', popupIds[index]); 
 
            element.addEventListener('mouseenter', () => { 
                showPopup(element, popupIds[index]); 
            }); 
 
            element.addEventListener('mouseleave', () => { 
                popupTimeout = setTimeout(() => { 
                    // Only close and reset if the cursor is not over the popup 
                    if (!jQuery('#elementor-popup-modal-' + popupIds[index] + ':hover').length) { 
                        closeAndResetCurrentPopup(); 
                    } 
                }, 100); 
            }); 
        }); 
 
        popupIds.forEach((id) => { 
            jQuery(document).on(
                'mouseenter',
                '#elementor-popup-modal-' + id,
                () => { 
                    clearTimeout(popupTimeout); 
                }
            ); 
 
            jQuery(document).on(
                'mouseleave',
                '#elementor-popup-modal-' + id,
                () => { 
                    popupTimeout = setTimeout(() => { 
                        if (!jQuery('#elementor-popup-modal-' + id + ':hover').length) { 
                            closeAndResetCurrentPopup(); 
                        } 
                    }, 100); 
                }
            ); 
        }); 
    } 
 
    // Setup each button with its specific popup ID 
    setupPopupInteraction('.showpopup', ['42123', '43016']); 
    setupPopupInteraction('.triggerModal', ['42132', '43020']); 
    setupPopupInteraction('.customTriggerPopup', ['42136']); 
    setupPopupInteraction('.displaypopup', ['46792']);   
    setupPopupInteraction('.multilingual_switcher', ['66787']); 
    setupPopupInteraction('.displayteams', ['42132']); // New button and popup ID
});

/* ===== count=50 in=DIV header ===== */
// JavaScript code to add 'scrolled' class to the header on scroll
document.addEventListener('DOMContentLoaded', function() {
    const header = document.querySelector('.main-header'); // Select the header by its class

    if(header) {
        window.addEventListener('scroll', () => {
            // Check if the page is scrolled more than 50 pixels
            if(window.scrollY > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        });
    }
});

/* ===== count=50 in=DIV header ===== */
var adClickData = localStorage.getItem('ad_click_data');
                var startTrialLink = document.getElementById('startTrialLink1');
                if (adClickData) {
                    startTrialLink.href += "?ad_click_data=" + encodeURIComponent(adClickData);
                }

/* ===== count=50 in=DIV header ===== */
jQuery(document).ready(function($) {
  // Function to toggle the icon based on popup visibility
  function toggleIconBasedOnPopup() {
    var icon = $('.toggle-icon-button').find('i');
    if ($('.mo-pop').is(':visible')) {
      icon.removeClass('fa-bars').addClass('fa-times');
    } else {
      icon.removeClass('fa-times').addClass('fa-bars');
    }
  }

  // Toggle icon when button is clicked (this might open the popup)
  $('.toggle-icon-button').on('click', function() {
    var icon = $(this).find('i');
    if (icon.hasClass('fa-bars')) {
      icon.removeClass('fa-bars').addClass('fa-times');
    } else {
      icon.removeClass('fa-times').addClass('fa-bars');
    }

    // Immediately check the popup visibility after the button click
    toggleIconBasedOnPopup();
  });

  // Detect clicks outside the popup and close it if necessary
  $(document).on('click', function(event) {
    if (!$(event.target).closest('.mo-pop, .toggle-icon-button').length && $('.mo-pop').is(':visible')) {
      $('.mo-pop').hide();  // Close the popup
      toggleIconBasedOnPopup();  // Adjust the icon after closing
    }
  });

  // If the popup has a close button, handle that as well
  $('.mo-pop').on('click', '.close-popup-button', function() {
    $('.mo-pop').hide();  // Close the popup
    toggleIconBasedOnPopup();  // Adjust the icon after closing
  });

  // Reduce the interval time for quicker checks (set to 100ms)
  setInterval(toggleIconBasedOnPopup, 100);
});

document.addEventListener('DOMContentLoaded', function () {
    var tabTitle = document.getElementById('elementor-tab-title-2014');
    
    if (tabTitle) {
        tabTitle.addEventListener('click', function (event) {
            event.preventDefault(); // Prevent the default dropdown behavior
            window.location.href = "https://www.desk365.io/pricing/"; // Redirect to the specified URL
        });
    }
});

/* ===== count=50 in=DIV popup ===== */
(function () {
    function run() {
      document.querySelectorAll('[data-lang-grid]').forEach(function (grid) {
        var links = Array.prototype.slice.call(grid.querySelectorAll('a.lang-link'));
        if (!links.length) return;

        function cleanPath(p) {
          p = (p || "/").split("?")[0].split("#")[0];
          p = p.replace(/\/+$/, "");
          return p || "/";
        }

        // Clear previous active + restore click behavior
        links.forEach(function (a) {
          a.classList.remove('is-active');
          a.removeAttribute('aria-current');

          // restore open-in-new-tab for non-active links
          a.setAttribute('target', '_blank');
          a.setAttribute('rel', 'noopener noreferrer');

          // remove previous blocker if any
          if (a.__langBlocker) {
            a.removeEventListener('click', a.__langBlocker);
            a.__langBlocker = null;
          }
        });

        var cur = cleanPath(window.location.pathname || "/");
        var curOrigin = window.location.origin;

        var best = null;
        var bestLen = -1;

        links.forEach(function (a) {
          var href = a.getAttribute("href");
          if (!href) return;

          try {
            var u = new URL(href, curOrigin);
            var linkPath = cleanPath(u.pathname);

            // Exact match
            if (cur === linkPath) {
              best = a;
              bestLen = 999999;
              return;
            }

            // Subpage match + boundary-safe (prevents /pt matching /pt-br)
            if (cur.startsWith(linkPath) && linkPath !== "/") {
              var boundaryOk = (cur.length === linkPath.length) || (cur.charAt(linkPath.length) === "/");
              if (boundaryOk && linkPath.length > bestLen) {
                best = a;
                bestLen = linkPath.length;
              }
            }

            // English root fallback
            if (linkPath === "/" && best == null) {
              best = a;
              bestLen = 0;
            }
          } catch (e) {}
        });

        if (best) {
          best.classList.add("is-active");
          best.setAttribute("aria-current", "page");

          // Block click on active link (no navigation, no new tab)
          best.removeAttribute('target');
          best.removeAttribute('rel');

          best.__langBlocker = function (e) {
            e.preventDefault();
            e.stopPropagation();
            return false;
          };
          best.addEventListener('click', best.__langBlocker, true);
        }
      });
    }

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", run);
    } else {
      run();
    }

    // Elementor sometimes injects widgets after DOMContentLoaded
    setTimeout(run, 300);
  })();

/* ===== count=50 in=DIV popup ===== */
function openPopup() {
    if (typeof elementorProFrontend !== 'undefined' && elementorProFrontend.modules.popup) {
        elementorProFrontend.modules.popup.showPopup({ id: 43016 });
    } else {
        console.error("Elementor Pro is not loaded. Ensure Elementor Pro is active and the page includes its scripts.");
    }
}

/* ===== count=50 in=BODY  ===== */
/**setTimeout(function(){
   jQuery('.blackfriday').addClass('show');
}, 1000);**/
	jQuery('.hide-friday .elementor-icon').click(function(){
	jQuery('.blackfriday').addClass('show');
	});

/* ===== count=50 in=BODY  ===== */
document.addEventListener('DOMContentLoaded', function() {
        // Initial state
        document.getElementById('section1').style.display = 'block';
        document.getElementById('section2').style.display = 'none';

        // Set default class for button1
        document.getElementById('button1').classList.add('onbutton');
        document.getElementById('button2').classList.remove('onbutton');
        document.getElementById('button1').classList.remove('offbutton');
        document.getElementById('button2').classList.add('offbutton');

        // Button click events
        document.getElementById('button1').addEventListener('click', function(event) {
            event.preventDefault(); // Prevent the default behavior (scroll to the top)
            document.getElementById('section1').style.display = 'block';
            document.getElementById('section2').style.display = 'none';

            // Add or remove classes for styling
            document.getElementById('button1').classList.add('onbutton');
            document.getElementById('button2').classList.remove('onbutton');
            document.getElementById('button1').classList.remove('offbutton');
            document.getElementById('button2').classList.add('offbutton');
        });

        document.getElementById('button2').addEventListener('click', function(event) {
            event.preventDefault(); // Prevent the default behavior (scroll to the top)
            document.getElementById('section1').style.display = 'none';
            document.getElementById('section2').style.display = 'block';

            // Add or remove classes for styling
            document.getElementById('button1').classList.remove('onbutton');
            document.getElementById('button2').classList.add('onbutton');
            document.getElementById('button1').classList.add('offbutton');
            document.getElementById('button2').classList.remove('offbutton');
        });
    });

/* ===== count=50 in=BODY  ===== */
document.addEventListener('click', function(e) {
    if (e.target.closest('.buy__now')) {
      gtag('event', 'conversion', {
        'send_to': 'AW-10786136538/oy_QCO662oQYENrDnZco'
      });
    }
  })
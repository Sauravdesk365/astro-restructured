// Inline scripts of pricing.html. At build time each block is put back into the page at its
// <script>/* @script N */</script> placeholder and runs inline, exactly as written here.
// The blocks are separate scripts: they are not run together as one file.

// @script 1

                    document.addEventListener('DOMContentLoaded', function () {
                      const buu1 = document.getElementById('buu1'); // yearly
                      const buu2 = document.getElementById('buu2'); // monthly

                      const plan1Value = document.getElementById('plan1Value');
                      const plan2Value = document.getElementById('plan2Value');
                      const plan3Value = document.getElementById('plan3Value');

                      // ✅ AI add-on element (1000 credits pack)
                      const aiAddonValue = document.getElementById('aiAddonValue'); // <— add this ID in Elementor

                      const currencyDisplay = document.getElementById('currencySelector-display');
                      const dropdownMenu = document.querySelector('.custom-dropdown__menu');

                      let currentCurrency = 'USD';

                      // Dropdown item click
                      document.querySelectorAll('.custom-dropdown__item').forEach(item => {
                        item.addEventListener('click', function () {
                          selectCurrency(this.textContent.trim());
                          dropdownMenu.style.display = 'none';
                        });
                      });

                      // Toggle dropdown
                      currencyDisplay.addEventListener('click', function () {
                        dropdownMenu.style.display =
                          (dropdownMenu.style.display === 'none' || dropdownMenu.style.display === '') ? 'block' : 'none';
                      });

                      // Close dropdown on outside click
                      document.addEventListener('click', function (event) {
                        if (!dropdownMenu.contains(event.target) && !currencyDisplay.contains(event.target)) {
                          dropdownMenu.style.display = 'none';
                        }
                      });

                      // Billing toggle buttons
                      buu1.addEventListener('click', function () {
                        buu1.classList.add('gbb');
                        buu2.classList.remove('gbb');
                        updatePrices(currentCurrency);
                      });

                      buu2.addEventListener('click', function () {
                        buu2.classList.add('gbb');
                        buu1.classList.remove('gbb');
                        updatePrices(currentCurrency);
                      });

                      function selectCurrency(currency) {
                        currentCurrency = currency;
                        currencyDisplay.innerHTML = currency + ' <span class="dropdown-icon">&#9662;</span>';
                        updatePrices(currency);
                      }

                      // ✅ Plan updater (your existing logic)
                      function updatePlanDom(planEl, currencySymbol, amountValue, isYearly) {
                        if (!planEl) return;

                        const currencySpan = planEl.querySelector('.currency');
                        const amountSpan = planEl.querySelector('.amount');
                        const line1 = planEl.querySelector('.details .line:nth-child(1)');
                        const line2 = planEl.querySelector('.details .line:nth-child(2)');

                        if (currencySpan) currencySpan.textContent = currencySymbol;
                        if (amountSpan) amountSpan.textContent = String(amountValue);

                        if (line1) line1.textContent = '/agent/month';
                        if (line2) line2.textContent = isYearly ? 'billed annually' : 'billed monthly';
                      }

                      // ✅ AI add-on updater (1000 credits pack)
                      function updateAiAddonDom(aiEl, currencySymbol, amountValue) {
                        if (!aiEl) return;

                        const currencySpan = aiEl.querySelector('.currency');
                        const amountSpan = aiEl.querySelector('.amount');
                        const suffixSpan = aiEl.querySelector('.suffix');

                        if (currencySpan) currencySpan.textContent = currencySymbol;
                        if (amountSpan) amountSpan.textContent = String(amountValue);

                        // keep "/1,000 credits" consistent
                        if (suffixSpan) suffixSpan.textContent = '/1,000 credits';
                        else {
                          // fallback if you don't use a .suffix span
                          aiEl.setAttribute('data-suffix', '/1,000 credits');
                        }
                      }

                      function updatePrices(currency = 'USD') {
                        const isYearly = buu1.classList.contains('gbb');

                        // Symbol + numeric prices (amount only)
                        const prices = {
                          USD: {
                            symbol: '$',
                            yearly: { plan1: 12, plan2: 22, plan3: 32 },
                            monthly: { plan1: 16, plan2: 28, plan3: 39 },
                            aiAddon1000: 50
                          },
                          EUR: {
                            symbol: '€',
                            yearly: { plan1: 12, plan2: 20, plan3: 30 },
                            monthly: { plan1: 16, plan2: 25, plan3: 36 },
                            aiAddon1000: 45
                          },
                          GBP: {
                            symbol: '£',
                            yearly: { plan1: 11, plan2: 18, plan3: 26 },
                            monthly: { plan1: 14, plan2: 22, plan3: 32 },
                            aiAddon1000: 40
                          },
                          AUD: {
                            symbol: 'A$',
                            yearly: { plan1: 19, plan2: 33, plan3: 48 },
                            monthly: { plan1: 26, plan2: 42, plan3: 58 },
                            aiAddon1000: 75
                          }
                        };

                        const selectedCurrency = prices[currency] ? currency : 'USD';
                        const billingKey = isYearly ? 'yearly' : 'monthly';

                        const symbol = prices[selectedCurrency].symbol;
                        const selected = prices[selectedCurrency][billingKey];

                        updatePlanDom(plan1Value, symbol, selected.plan1, isYearly);
                        updatePlanDom(plan2Value, symbol, selected.plan2, isYearly);
                        updatePlanDom(plan3Value, symbol, selected.plan3, isYearly);

                        // ✅ AI add-on pricing update
                        updateAiAddonDom(aiAddonValue, symbol, prices[selectedCurrency].aiAddon1000);
                      }

                      // Init: yearly + USD
                      buu1.classList.add('gbb');
                      updatePrices('USD');
                    });
                  

// @script 2

                    (function () {
                      var currentPlan = "yearly";

                      var prices = {
                        yearly: {
                          desk365: 22,
                          zohodesk: 23,
                          freshworks: 55,
                          zendesk: 115
                        },
                        monthly: {
                          desk365: 28,
                          zohodesk: 35,
                          freshworks: 66,
                          zendesk: 149
                        }
                      };

                      var companies = ["desk365", "zohodesk", "freshworks", "zendesk"];

                      function formatNumberWithCommas(number) {
                        return Number(number).toLocaleString();
                      }

                      function updateValues(agents) {
                        agents = Number(agents);

                        var activePrices = prices[currentPlan];
                        var costs = {};
                        var maxCost = 0;

                        companies.forEach(function (company) {
                          var cost;

                          if (currentPlan === "yearly") {
                            cost = agents * activePrices[company] * 12;
                          } else {
                            cost = agents * activePrices[company];
                          }

                          costs[company] = cost;

                          if (cost > maxCost) {
                            maxCost = cost;
                          }

                          var valueEl = document.getElementById("value-" + company);
                          if (valueEl) {
                            valueEl.textContent = "$" + formatNumberWithCommas(cost);
                          }
                        });

                        var tallestBar = 0;

                        companies.forEach(function (company) {
                          var barEl = document.getElementById("bar-" + company);
                          if (!barEl) return;

                          var isMobile = window.innerWidth <= 767;
                          var minHeight = isMobile ? 52 : 68;
                          var maxHeight = isMobile ? 220 : 414;

                          var scaledHeight = minHeight + ((costs[company] / maxCost) * (maxHeight - minHeight));
                          barEl.style.height = scaledHeight + "px";

                          if (scaledHeight > tallestBar) {
                            tallestBar = scaledHeight;
                          }
                        });

                        var chartEl = document.querySelector(".d365-chart");
                        if (chartEl) {
                          if (window.innerWidth <= 767) {
                            chartEl.style.height = (tallestBar + 46) + "px";
                          } else {
                            chartEl.style.height = "330px";
                          }
                        }

                        var tooltip = document.getElementById("unique-slider-tooltip-1");
                        if (tooltip) {
                          tooltip.innerHTML = 'Number of agents: <strong>' + agents + '</strong>';
                        }
                      }

                      function setPlan(plan) {
                        currentPlan = plan;

                        var yearlyBtn = document.getElementById("d365-yearly-btn");
                        var monthlyBtn = document.getElementById("d365-monthly-btn");

                        if (!yearlyBtn || !monthlyBtn) return;

                        yearlyBtn.classList.toggle("active", plan === "yearly");
                        monthlyBtn.classList.toggle("active", plan === "monthly");

                        yearlyBtn.setAttribute("aria-pressed", plan === "yearly" ? "true" : "false");
                        monthlyBtn.setAttribute("aria-pressed", plan === "monthly" ? "true" : "false");

                        var slider = document.getElementById("unique-agent-slider-1");
                        if (slider) {
                          updateValues(slider.value);
                        }
                      }

                      document.addEventListener("DOMContentLoaded", function () {
                        var slider = document.getElementById("unique-agent-slider-1");
                        var yearlyBtn = document.getElementById("d365-yearly-btn");
                        var monthlyBtn = document.getElementById("d365-monthly-btn");

                        if (slider) {
                          slider.addEventListener("input", function () {
                            updateValues(this.value);
                          });

                          slider.addEventListener("change", function () {
                            updateValues(this.value);
                          });
                        }

                        if (yearlyBtn) {
                          yearlyBtn.addEventListener("click", function (e) {
                            e.preventDefault();
                            setPlan("yearly");
                          });
                        }

                        if (monthlyBtn) {
                          monthlyBtn.addEventListener("click", function (e) {
                            e.preventDefault();
                            setPlan("monthly");
                          });
                        }

                        window.addEventListener("resize", function () {
                          var slider = document.getElementById("unique-agent-slider-1");
                          if (slider) {
                            updateValues(slider.value);
                          }
                        });

                        setPlan("yearly");
                      });
                    })();
                  

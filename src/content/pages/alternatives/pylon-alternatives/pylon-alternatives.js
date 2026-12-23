// Inline scripts of pylon-alternatives.html. At build time each block is put back into the page at its
// <script>/* @script N */</script> placeholder and runs inline, exactly as written here.
// The blocks are separate scripts: they are not run together as one file.

// @script 1

        var noOfAgents = 25;
        document.getElementById("noOfAgents").textContent = noOfAgents;

        const desk365PricePerAgent = 20;
        const competitorPricePerAgent = 139;

        document.getElementById("desk365-price").textContent = "$" + (noOfAgents * desk365PricePerAgent);
        document.getElementById("first-comp-price").textContent = "$" + (noOfAgents * competitorPricePerAgent);

        const maxDesk365Price = desk365PricePerAgent * 50;
        const maxCompetitorPrice = competitorPricePerAgent * 50;

        const maxPossiblePrice = Math.max(maxCompetitorPrice, maxDesk365Price);

        const minDesk365BarHeight = (desk365PricePerAgent * noOfAgents / maxPossiblePrice) * 100;
        const minCompetitorBarHeight = (competitorPricePerAgent * noOfAgents / maxPossiblePrice) * 100;

        document.getElementById('desk365-bar').style.height = minDesk365BarHeight + "%";
        document.getElementById('first-comp-bar').style.height = minCompetitorBarHeight + "%";

        slider.addEventListener('input', (event) => {
            const sliderValue = parseInt(event.target.value, 10);
            updateGraph(sliderValue);
        });

        const updateGraph = (sliderValue) => {
            noOfAgents = sliderValue;
            document.getElementById("noOfAgents").textContent = noOfAgents;

            const newDesk365Price = noOfAgents * desk365PricePerAgent;
            const newCompetitorPrice = noOfAgents * competitorPricePerAgent;

            document.getElementById("desk365-price").textContent = "$" + newDesk365Price;
            document.getElementById("first-comp-price").textContent = "$" + newCompetitorPrice;

            const newDesk365BarHeight = (newDesk365Price / maxPossiblePrice) * 100;
            const newCompetitorBarHeight = (newCompetitorPrice / maxPossiblePrice) * 100;

            document.getElementById('desk365-bar').style.height = newDesk365BarHeight + "%";
            document.getElementById('first-comp-bar').style.height = newCompetitorBarHeight + "%";
        }

        // Initial call to updateGraph with the initial value (25)
        updateGraph(noOfAgents);
    

import axios from "axios";

// get nearby shops
const getNearbyAgriShops = async (req, res) => {
  try {
    const { latitude, longitude, radius } = req.query;
    const API_KEY = process.env.GOOGLE_API_KEY;
    const searchRadius = radius ? radius : 5000; // default = 5km

    // agriculture matching keywords
    const keywords = [
      "fertilizer",
      "seed",
      "pesticide",
      "agro",
      "agriculture",
      "krishi kendra",
      "krushi kendra",
      "farm supply",
      "tractor",
    ].join(" ");
    // Search agriculture related stores
    const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json
      ?location=${latitude},${longitude}
      &radius=${searchRadius}
      &keyword=${encodeURIComponent(keywords)}
      &key=${API_KEY}`;
    const response = await axios.get(url.replace(/\s+/g, ""));
    res.json({
      status: "success",
      count: response.data.results.length,
      shops: response.data.results,
    });
  } catch (error) {
    res.status(500).json({ status: "error", error: error.message });
  }
};

// get argiculture news
const getAgricultureNews = async (req, res) => {
  // const NEWS_API_KEY =
  //   "api_live_x7YkZ9dhGKX7uKR4ZMA5c2BHxNZ4ZXOmOJvIL9mxd32bzLe8VCzDTAY2iGR"; // apitube api

  const NEWS_API_KEY = "pub_c3dfe7a4374947038ebd8042ee4fb142"; // newsdata api
  const query = encodeURIComponent(
    "agri OR agriculture OR farming OR farmer OR crop OR agritech OR agricultural OR fertilizers"
  );
  try {
    const url = `https://newsdata.io/api/1/news?apikey=${NEWS_API_KEY}&country=in&language=hi&q=${query}`;

    const response = await axios.get(url);
    res.json({
      status: "success",
      count: response.data.results.length,
      news: response.data.results,
    });
    // console.log(response.data.results);
  } catch (error) {
    res.status(500).json({ status: "error", error: error.message });
  }
};

export { getNearbyAgriShops, getAgricultureNews };

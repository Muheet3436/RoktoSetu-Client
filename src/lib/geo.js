import geoData from "./geo-data.json";

// Source: https://github.com/nuhil/bangladesh-geocode (districts + upazilas JSON)
export const DISTRICTS = Object.keys(geoData).sort();
export const getUpazilas = (district) => (district && geoData[district]) || [];

import axios from "axios";
import { apikey } from '../constants';

const forecastEndpoint = params => `https://api.weatherapi.com/v1/forecast.json?key=${apikey}&q=${params.cityName}&days=${params.days}&aqi=no&alerts=no`;

const locationEndpoint = params => `https://api.weatherapi.com/v1/search.json?key=${apikey}&q=${params.cityName}`;


const apiCall = async (endpoint) => {
    const options = {
        method: 'GET',
        url: endpoint
    }
    try {
        const response = await axios.request(options);
        return response.data;
    }
    catch (err) {
        console.log('errors: ', err);
        return null;
    }
}

export const fetchWeatherForecast = params => {
    let foreCastUrl = forecastEndpoint(params);
    return apiCall(foreCastUrl);
}

export const fetchLocations = params => {
    let locationUrl = locationEndpoint(params);
    return apiCall(locationUrl);
}
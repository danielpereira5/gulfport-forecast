export interface WeatherApiResponse {
  hourly: {
    time: string[]
    wind_speed_10m: number[]
    precipitation: number[]
    precipitation_probability: number[]
    visibility: number[]
    weather_code: number[]
  }
}

export interface MarineApiResponse {
  hourly: {
    time: string[]
    wave_height: number[]
  }
}

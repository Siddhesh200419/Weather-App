import { Stack } from "expo-router";
import { debounce } from "lodash";
import React, { useCallback, useEffect, useState } from "react";
import {
  Animated,
  Image,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  CalendarDaysIcon,
  MagnifyingGlassIcon,
} from "react-native-heroicons/outline";
import { MapPinIcon } from "react-native-heroicons/solid";
import * as Progress from 'react-native-progress';
import { SafeAreaView } from "react-native-safe-area-context";
import { fetchLocations, fetchWeatherForecast } from "../api/weather";
import { getData, storeData } from "../utils/asyncStorage";

// Weather images mapping
const weatherImages = {
  'Partly cloudy': require('../assets/images/partlycloudy.png'),
  'Moderate rain': require('../assets/images/moderaterain.png'),
  'Patchy rain possible': require('../assets/images/moderaterain.png'),
  'Sunny': require('../assets/images/sun.png'),
  'Clear': require('../assets/images/sun.png'),
  'Overcast': require('../assets/images/cloud.png'),
  'Cloudy': require('../assets/images/cloud.png'),
  'Light rain': require('../assets/images/moderaterain.png'),
  'Moderate rain at times': require('../assets/images/moderaterain.png'),
  'Heavy rain': require('../assets/images/heavyrain.png'),
  'Heavy rain at times': require('../assets/images/heavyrain.png'),
  'Moderate or heavy freezing rain': require('../assets/images/heavyrain.png'),
  'Moderate or heavy rain shower': require('../assets/images/heavyrain.png'),
  'Moderate or heavy rain with thunder': require('../assets/images/heavyrain.png'),
  'Mist': require('../assets/images/mist.png'),
  'other': require('../assets/images/moderaterain.png')
};

export default function Index() {
  const [showSearch, toggleSearch] = useState(false);
  const [locations, setLocations] = useState([]);
  const [weather, setWeather] = useState({});
  const [loading, setLoading] = useState(true);
  const [fadeAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    if (!loading) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }).start();
    }
  }, [loading]);

  const handleSearch = (value) => {
    if (value.length > 2) {
      fetchLocations({ cityName: value }).then((data) => {
        setLocations(data);
      });
    }
  };

  const handleTextDebounce = useCallback(debounce(handleSearch, 1200), []);

  const handleLocation = (loc) => {
    console.log("location: ", loc);
    setLocations([]);
    setLoading(true);
    toggleSearch(false);

    fetchWeatherForecast({
      cityName: loc.name,
      days: '7'
    }).then(data => {
      setWeather(data);
      setLoading(false);
      storeData('city', loc.name);
    });
  };

  useEffect(() => {
    fetchMyWeatherData();
  }, []);

  const fetchMyWeatherData = async () => {
    let myCity = await getData('city');
    let cityName = 'Mumbai';
    if (myCity) cityName = myCity;

    fetchWeatherForecast({
      cityName,
      days: '7'
    }).then(data => {
      setWeather(data);
      setLoading(false);
    });
  };

  const { current, location } = weather;

  return (
    <SafeAreaView
      style={{ flex: 1 }}
      edges={["top", "right", "bottom", "left"]}
    >
      <StatusBar barStyle="light-content" />
      <Stack.Screen options={{ headerShown: false }} />
      <View className="flex-1 relative">
        {/* Enhanced gradient background */}
        <Image
          blurRadius={90}
          source={require("../assets/images/bg.png")}
          className="absolute h-full w-full"
          resizeMode="cover"
        />
        <View
          className="absolute h-full w-full"
          style={{
            backgroundColor: "rgba(15,23,42,0.4)",
          }}
        />
        
        {/* Animated gradient overlay */}
        <View
          className="absolute h-full w-full"
          style={{
            background: 'linear-gradient(135deg, rgba(99,102,241,0.1) 0%, rgba(139,92,246,0.15) 100%)',
          }}
        />

        {loading ? (
          <View className="flex-1 flex-row justify-center items-center">
            <View className="items-center">
              <Progress.CircleSnail thickness={6} size={100} color={["#60A5FA", "#A78BFA", "#EC4899"]} />
              <Text className="text-white/80 mt-6 text-lg font-medium">Loading weather...</Text>
            </View>
          </View>
        ) : (
          <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
            <SafeAreaView className="flex flex-1">
              {/* Modern search section with glassmorphism */}
              <View className="mx-5 mt-4 mb-2 relative z-50">
                <View
                  className="flex-row justify-end items-center rounded-2xl overflow-hidden"
                  style={{
                    backgroundColor: showSearch ? "rgba(255,255,255,0.15)" : "transparent",
                    borderWidth: showSearch ? 1 : 0,
                    borderColor: "rgba(255,255,255,0.2)",
                    backdropFilter: "blur(10px)",
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: showSearch ? 0.3 : 0,
                    shadowRadius: 12,
                    elevation: showSearch ? 5 : 0,
                  }}
                >
                  {showSearch && (
                    <TextInput
                      onChangeText={handleTextDebounce}
                      placeholder="Search for cities..."
                      placeholderTextColor={"rgba(255,255,255,0.5)"}
                      className="pl-6 h-14 flex-1 text-base text-white font-medium"
                      autoFocus
                    />
                  )}

                  <TouchableOpacity
                    onPress={() => toggleSearch(!showSearch)}
                    style={{
                      backgroundColor: "rgba(255,255,255,0.2)",
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.2,
                      shadowRadius: 4,
                    }}
                    className="rounded-xl p-3 m-1.5"
                  >
                    <MagnifyingGlassIcon size={24} color="white" />
                  </TouchableOpacity>
                </View>

                {/* Enhanced search results */}
                {locations.length > 0 && showSearch && (
                  <View
                    className="absolute w-full rounded-2xl mt-20 overflow-hidden"
                    style={{
                      backgroundColor: "rgba(255,255,255,0.95)",
                      backdropFilter: "blur(20px)",
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 8 },
                      shadowOpacity: 0.25,
                      shadowRadius: 16,
                      elevation: 10,
                    }}
                  >
                    {locations.map((loc, index) => {
                      let showBorder = index + 1 !== locations.length;
                      return (
                        <TouchableOpacity
                          key={index}
                          onPress={() => handleLocation(loc)}
                          className={`flex-row items-center p-4 px-6 ${
                            showBorder ? "border-b border-gray-100" : ""
                          }`}
                          activeOpacity={0.6}
                        >
                          <View className="bg-blue-50 rounded-full p-2">
                            <MapPinIcon size={20} color="#3B82F6" />
                          </View>
                          <Text className="text-gray-800 text-base ml-4 font-semibold">
                            {loc?.name}, {loc?.country}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}
              </View>

              {/* forecast section */}
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 30 }}
              >
                <View className="mx-5 mt-4">
                  {/* Enhanced location display */}
                  <View className="items-center mb-6">
                    <View className="flex-row items-center mb-2">
                      <View className="bg-white/20 rounded-full p-2 mr-2">
                        <MapPinIcon size={20} color="white" />
                      </View>
                      <Text className="text-white text-center text-4xl font-bold tracking-tight">
                        {location?.name}
                      </Text>
                    </View>
                    <Text className="text-lg font-medium text-white/70 tracking-wide">
                      {location?.country}
                    </Text>
                  </View>

                  {/* Main weather card with glassmorphism */}
                  <View
                    className="rounded-3xl p-6 mb-6"
                    style={{
                      backgroundColor: "rgba(255,255,255,0.1)",
                      borderWidth: 1,
                      borderColor: "rgba(255,255,255,0.2)",
                      backdropFilter: "blur(20px)",
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 8 },
                      shadowOpacity: 0.3,
                      shadowRadius: 16,
                      elevation: 8,
                    }}
                  >
                    {/* weather image */}
                    <View className="items-center my-4">
                      <Image
                        source={weatherImages[current?.condition?.text] || weatherImages['other']}
                        className="w-48 h-48"
                      />
                    </View>

                    {/* Temperature display */}
                    <View className="items-center mb-4">
                      <Text className="text-center font-bold text-white text-8xl tracking-tighter">
                        {current?.temp_c}°
                      </Text>
                      <View className="bg-white/20 rounded-full px-6 py-2 mt-4">
                        <Text className="text-center text-white text-lg font-semibold tracking-wide">
                          {current?.condition?.text}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Enhanced Stats Cards */}
                  <View className="flex-row justify-between mb-6 gap-3">
                    {/* Wind Card */}
                    <View
                      className="flex-1 items-center p-5 rounded-2xl"
                      style={{
                        backgroundColor: "rgba(96,165,250,0.15)",
                        borderWidth: 1,
                        borderColor: "rgba(96,165,250,0.3)",
                        backdropFilter: "blur(10px)",
                      }}
                    >
                      <View className="bg-white/20 rounded-full p-3 mb-3">
                        <Image
                          source={require("../assets/icons/wind.png")}
                          className="h-7 w-7"
                        />
                      </View>
                      <Text className="text-white/60 text-xs font-medium mb-1 uppercase tracking-wider">Wind</Text>
                      <Text className="text-white font-bold text-xl">{current?.wind_kph}</Text>
                      <Text className="text-white/70 text-xs">km/h</Text>
                    </View>

                    {/* Humidity Card */}
                    <View
                      className="flex-1 items-center p-5 rounded-2xl"
                      style={{
                        backgroundColor: "rgba(167,139,250,0.15)",
                        borderWidth: 1,
                        borderColor: "rgba(167,139,250,0.3)",
                        backdropFilter: "blur(10px)",
                      }}
                    >
                      <View className="bg-white/20 rounded-full p-3 mb-3">
                        <Image
                          source={require("../assets/icons/drop.png")}
                          className="h-7 w-7"
                        />
                      </View>
                      <Text className="text-white/60 text-xs font-medium mb-1 uppercase tracking-wider">Humidity</Text>
                      <Text className="text-white font-bold text-xl">{current?.humidity}</Text>
                      <Text className="text-white/70 text-xs">percent</Text>
                    </View>

                    {/* Sunrise Card */}
                    <View
                      className="flex-1 items-center p-5 rounded-2xl"
                      style={{
                        backgroundColor: "rgba(251,191,36,0.15)",
                        borderWidth: 1,
                        borderColor: "rgba(251,191,36,0.3)",
                        backdropFilter: "blur(10px)",
                      }}
                    >
                      <View className="bg-white/20 rounded-full p-3 mb-3">
                        <Image
                          source={require("../assets/icons/sun.png")}
                          className="h-7 w-7"
                        />
                      </View>
                      <Text className="text-white/60 text-xs font-medium mb-1 uppercase tracking-wider">Sunrise</Text>
                      <Text className="text-white font-bold text-base">
                        {weather?.forecast?.forecastday?.[0]?.astro?.sunrise}
                      </Text>
                    </View>
                  </View>

                  {/* Enhanced Forecast section */}
                  <View className="mb-4">
                    <View
                      className="flex-row items-center justify-between mb-4 px-2 py-3 rounded-xl"
                      style={{
                        backgroundColor: "rgba(255,255,255,0.1)",
                        borderWidth: 1,
                        borderColor: "rgba(255,255,255,0.15)",
                      }}
                    >
                      <View className="flex-row items-center">
                        <View className="bg-white/20 rounded-full p-2 mr-3">
                          <CalendarDaysIcon size={20} color="white" />
                        </View>
                        <Text className="text-white text-lg font-bold tracking-wide">
                          7-Day Forecast
                        </Text>
                      </View>
                    </View>

                    <ScrollView
                      horizontal
                      contentContainerStyle={{ paddingHorizontal: 2, paddingVertical: 4 }}
                      showsHorizontalScrollIndicator={false}
                    >
                      {weather?.forecast?.forecastday?.map((item, index) => {
                        let date = new Date(item.date);
                        let options = { weekday: 'short' };
                        let dayName = date.toLocaleDateString('en-US', options);

                        return (
                          <View
                            key={index}
                            className="flex justify-center items-center w-28 rounded-2xl py-5 space-y-2 mr-3"
                            style={{
                              backgroundColor: "rgba(255,255,255,0.12)",
                              borderWidth: 1,
                              borderColor: "rgba(255,255,255,0.2)",
                              backdropFilter: "blur(10px)",
                              shadowColor: "#000",
                              shadowOffset: { width: 0, height: 4 },
                              shadowOpacity: 0.2,
                              shadowRadius: 8,
                              elevation: 4,
                            }}
                          >
                            <Text className="text-white/80 font-semibold text-base tracking-wide">{dayName}</Text>
                            <Image
                              source={weatherImages[item?.day?.condition?.text] || weatherImages['other']}
                              className="h-14 w-14"
                            />
                            <Text className="text-white text-2xl font-bold">
                              {item?.day?.avgtemp_c}°
                            </Text>
                            <View className="flex-row items-center space-x-1">
                              <Text className="text-white/60 text-xs">↑ {item?.day?.maxtemp_c}°</Text>
                              <Text className="text-white/60 text-xs">↓ {item?.day?.mintemp_c}°</Text>
                            </View>
                          </View>
                        );
                      })}
                    </ScrollView>
                  </View>
                </View>
              </ScrollView>
            </SafeAreaView>
          </Animated.View>
        )}
      </View>
    </SafeAreaView>
  );
}
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Zap, Upload, Camera, ImageIcon, Loader2, CheckCircle2, CloudLightning, Droplets, Wind, Thermometer, MapPin, Search, Send } from 'lucide-react';
import { getTranslation } from '../../lib/translations';
import { 
  detectDisease, 
  getCropRecommendation, 
  getCropRotation, 
  getWeather, 
  getMandiPrice 
} from '../../services/api';

interface FeatureUIProps {
  moduleId: string;
  moduleName: string;
  onClose: () => void;
  language: string;
}

export default function FeatureUI({ moduleId, moduleName, onClose, language }: FeatureUIProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);

  // Form States
  const [formInputs, setFormInputs] = useState<any>({
    n: '', p: '', k: '', temp: '', humidity: '', ph: '', rainfall: '',
    previous_crop: '',
    city: '',
    state: '', district: '', commodity: ''
  });

  // Weather results
  const [weatherData, setWeatherData] = useState<any>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormInputs({ ...formInputs, [e.target.name]: e.target.value });
  };

  const getTranslatedTitle = () => {
    switch (moduleId) {
      case 'recommendation': return getTranslation(language, 'modCropRecTitle');
      case 'rotation': return getTranslation(language, 'modCropRotTitle');
      case 'weather': return getTranslation(language, 'modWeatherTitle');
      case 'disease': return getTranslation(language, 'modDiseaseTitle');
      case 'fertilizer': return getTranslation(language, 'modFertilizerTitle');
      case 'disease_fertilizer': return getTranslation(language, 'modDiseaseFertilizerTitle');
      case 'mandi': return getTranslation(language, 'modMandiTitle');
      case 'crop_health': return getTranslation(language, 'modCropHealthTitle');
      default: return moduleName;
    }
  };

  const translatedTitle = getTranslatedTitle();

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRunAnalysis = async () => {
    setIsAnalyzing(true);
    setResult(null);
    try {
      let response;
      let data = [];
      let message = '';

      if (moduleId === 'disease' || moduleId === 'disease_fertilizer' || moduleId === 'crop_health') {
        if (!imageFile) {
          alert("Please upload an image first");
          setIsAnalyzing(false);
          return;
        }
        response = await detectDisease(imageFile);
        message = response.report;
        // Parse the report lines into a data array if possible
        const lines = response.report.split('\n');
        data = lines.map((line: string) => {
          const parts = line.split(':');
          return { label: parts[0], value: parts[1] || '' };
        });
      } else if (moduleId === 'recommendation') {
        response = await getCropRecommendation({
          n: parseFloat(formInputs.n),
          p: parseFloat(formInputs.p),
          k: parseFloat(formInputs.k),
          temp: parseFloat(formInputs.temp),
          humidity: parseFloat(formInputs.humidity),
          ph: parseFloat(formInputs.ph),
          rainfall: parseFloat(formInputs.rainfall)
        });
        message = `Based on your soil and climate data, the most suitable crop is: ${response.recommendation}`;
        data = [
          { label: 'Recommended Crop', value: response.recommendation },
          { label: 'Confidence', value: 'High' }
        ];
      } else if (moduleId === 'rotation') {
        response = await getCropRotation({
          n: parseFloat(formInputs.n),
          p: parseFloat(formInputs.p),
          k: parseFloat(formInputs.k),
          previous_crop: formInputs.previous_crop
        });
        message = response.recommendation; // This returns a string advice
      } else if (moduleId === 'mandi') {
        response = await getMandiPrice(formInputs.state, formInputs.district, formInputs.commodity);
        message = response.report;
      }

      setResult({
        status: 'success',
        title: getTranslation(language, 'analysisComplete'),
        message: message,
        data: data.length > 0 ? data : undefined
      });
    } catch (error) {
      console.error(error);
      setResult({
        status: 'error',
        title: 'Error',
        message: 'Failed to connect to backend. Please ensure the server is running.'
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const fetchWeather = async () => {
    if (!formInputs.city) return;
    setIsAnalyzing(true);
    try {
      const data = await getWeather(formInputs.city);
      setWeatherData(data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const renderFeatureContent = () => {
    switch (moduleId) {
      case 'crop_health':
      case 'disease':
      case 'disease_fertilizer':
        return (
          <div className="space-y-6">
            <div className="flex flex-col items-center justify-center p-10 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-[2rem] bg-slate-50 dark:bg-slate-900/50 hover:border-emerald-500/50 transition-all group relative overflow-hidden">
              {selectedImage ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="relative w-full max-w-md aspect-video rounded-2xl overflow-hidden shadow-lg"
                >
                  <img src={selectedImage} alt="Selected" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  {!isAnalyzing && !result && (
                    <button 
                      onClick={() => { setSelectedImage(null); setImageFile(null); }}
                      className="absolute top-2 right-2 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-all"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  {isAnalyzing && (
                    <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center">
                      <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  )}
                </motion.div>
              ) : (
                <div className="flex flex-col items-center">
                  <div className="relative mb-6">
                    <div className="w-24 h-24 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform">
                      <Camera className="w-12 h-12" />
                    </div>
                  </div>
                  
                  <div className="text-center mb-8">
                    <p className="text-xl font-bold text-slate-800 dark:text-white mb-2">{getTranslation(language, 'uploadImage')}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
                      {getTranslation(language, 'clearImageInstruction')}
                    </p>
                  </div>

                  <label className="flex items-center justify-center gap-2 px-8 py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-2xl cursor-pointer transition-all shadow-lg shadow-emerald-500/20">
                    <Upload className="w-5 h-5" />
                    {getTranslation(language, 'selectImage')}
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </label>
                </div>
              )}
            </div>

            {selectedImage && !isAnalyzing && !result && (
              <div className="flex justify-center">
                <button 
                  onClick={handleRunAnalysis}
                  className="flex items-center gap-2 px-10 py-5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-black rounded-2xl shadow-xl hover:scale-105 transition-all"
                >
                  <Zap className="w-6 h-6" />
                  RUN AI DIAGNOSIS
                </button>
              </div>
            )}

            <AnalysisResult isAnalyzing={isAnalyzing} result={result} language={language} />
          </div>
        );

      case 'recommendation':
        return (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-800 p-8 rounded-[2rem] border border-slate-200 dark:border-slate-700 shadow-sm">
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg text-emerald-600">
                  <Droplets className="w-5 h-5" />
                </div>
                Enter Soil & Climate Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <InputField label="Nitrogen (N)" name="n" value={formInputs.n} onChange={handleInputChange} placeholder="90" />
                <InputField label="Phosphorus (P)" name="p" value={formInputs.p} onChange={handleInputChange} placeholder="42" />
                <InputField label="Potassium (K)" name="k" value={formInputs.k} onChange={handleInputChange} placeholder="43" />
                <InputField label="Temperature (°C)" name="temp" value={formInputs.temp} onChange={handleInputChange} placeholder="25" />
                <InputField label="Humidity (%)" name="humidity" value={formInputs.humidity} onChange={handleInputChange} placeholder="80" />
                <InputField label="pH Level" name="ph" value={formInputs.ph} onChange={handleInputChange} placeholder="6.5" />
                <InputField label="Rainfall (mm)" name="rainfall" value={formInputs.rainfall} onChange={handleInputChange} placeholder="200" />
              </div>
              <div className="mt-8 flex justify-center">
                <button 
                  onClick={handleRunAnalysis}
                  className="flex items-center gap-2 px-10 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl transition-all shadow-lg"
                >
                  Get Recommendation
                </button>
              </div>
            </div>
            <AnalysisResult isAnalyzing={isAnalyzing} result={result} language={language} />
          </div>
        );

      case 'rotation':
        return (
          <div className="space-y-6">
             <div className="bg-white dark:bg-slate-800 p-8 rounded-[2rem] border border-slate-200 dark:border-slate-700 shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InputField label="Nitrogen (N)" name="n" value={formInputs.n} onChange={handleInputChange} placeholder="90" />
                <InputField label="Phosphorus (P)" name="p" value={formInputs.p} onChange={handleInputChange} placeholder="42" />
                <InputField label="Potassium (K)" name="k" value={formInputs.k} onChange={handleInputChange} placeholder="43" />
                <InputField label="Previous Crop" name="previous_crop" value={formInputs.previous_crop} onChange={handleInputChange} placeholder="rice" />
              </div>
              <div className="mt-8 flex justify-center">
                <button 
                  onClick={handleRunAnalysis}
                  className="flex items-center gap-2 px-10 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl transition-all shadow-lg"
                >
                  Get Rotation Advice
                </button>
              </div>
            </div>
            <AnalysisResult isAnalyzing={isAnalyzing} result={result} language={language} />
          </div>
        );

      case 'mandi':
        return (
          <div className="space-y-6">
             <div className="bg-white dark:bg-slate-800 p-8 rounded-[2rem] border border-slate-200 dark:border-slate-700 shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <InputField label="State" name="state" value={formInputs.state} onChange={handleInputChange} placeholder="Punjab" />
                <InputField label="District" name="district" value={formInputs.district} onChange={handleInputChange} placeholder="Amritsar" />
                <InputField label="Commodity" name="commodity" value={formInputs.commodity} onChange={handleInputChange} placeholder="Wheat" />
              </div>
              <div className="mt-8 flex justify-center">
                <button 
                  onClick={handleRunAnalysis}
                  className="flex items-center gap-2 px-10 py-4 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-2xl transition-all shadow-lg"
                >
                  Check Market Price
                </button>
              </div>
            </div>
            <AnalysisResult isAnalyzing={isAnalyzing} result={result} language={language} />
          </div>
        );

      case 'weather':
        return (
          <div className="space-y-8">
            <div className="flex gap-4 max-w-md mx-auto">
              <input 
                type="text" 
                name="city"
                value={formInputs.city}
                onChange={handleInputChange}
                placeholder="Enter City Name"
                className="flex-1 px-6 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <button 
                onClick={fetchWeather}
                className="p-4 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 transition-all shadow-lg"
              >
                <Search className="w-6 h-6" />
              </button>
            </div>

            {weatherData ? (
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-8 rounded-[2.5rem] text-white shadow-xl relative overflow-hidden group">
                    <div className="relative z-10">
                      <CloudLightning className="w-12 h-12 mb-4" />
                      <div className="text-4xl font-black mb-1">{weatherData.current.temp_c}°C</div>
                      <div className="text-lg font-bold opacity-90">{weatherData.current.condition}</div>
                      <div className="mt-4 flex items-center gap-2 text-sm font-medium bg-white/20 w-fit px-3 py-1 rounded-full">
                        <MapPin className="w-3.5 h-3.5" /> {weatherData.current.city}, {weatherData.current.region}
                      </div>
                    </div>
                  </div>
                  
                  <div className="md:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                      { label: getTranslation(language, 'humidity'), value: `${weatherData.current.humidity}%`, icon: <Droplets className="w-5 h-5" /> },
                      { label: getTranslation(language, 'wind'), value: `${weatherData.current.wind_kph} km/h`, icon: <Wind className="w-5 h-5" /> },
                      { label: 'Condition', value: weatherData.current.condition, icon: <Thermometer className="w-5 h-5" /> }
                    ].map((item, i) => (
                      <div key={i} className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-all">
                        <div className="text-blue-500 mb-3">{item.icon}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 font-bold mb-1">{item.label}</div>
                        <div className="text-lg font-bold">{item.value}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {weatherData.forecast && (
                  <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-8 border border-slate-100 dark:border-slate-700 shadow-sm">
                    <h3 className="text-xl font-bold mb-6">{getTranslation(language, 'forecastTitle')}</h3>
                    <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                      {weatherData.forecast.forecast.map((day: any, i: number) => (
                        <div key={i} className="flex-shrink-0 w-32 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/50 flex flex-col items-center gap-2 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all cursor-default">
                          <span className="text-xs font-bold text-slate-500">{day.date}</span>
                          <CloudLightning className="w-6 h-6 text-blue-500" />
                          <span className="text-lg font-bold">{day.avg_temp || day.max_temp}°</span>
                          <span className="text-[10px] text-slate-400 text-center leading-tight">{day.condition}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
                <div className="flex flex-col items-center justify-center py-10 opacity-50">
                    <CloudLightning className="w-16 h-16 text-slate-300 mb-4" />
                    <p>Enter a city to see weather reports</p>
                </div>
            )}
          </div>
        );

      default:
        return (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-6">
              <Search className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-bold mb-2">{getTranslation(language, 'comingSoon')}</h3>
            <p className="text-slate-500 dark:text-slate-400 max-w-md">
              {getTranslation(language, 'featureComingSoonFull')}
            </p>
          </div>
        );
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 dark:bg-[#0B1120] transition-colors duration-300 relative overflow-y-auto">
      <div className="max-w-5xl mx-auto w-full p-6 md:p-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10 flex items-center justify-between"
        >
          <div className="flex items-center gap-4">
            <button 
              onClick={onClose}
              className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all text-slate-600 dark:text-slate-300"
            >
              <X className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{translatedTitle}</h1>
              <p className="text-slate-500 dark:text-slate-400 font-medium">{getTranslation(language, 'smartAgri')}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          {renderFeatureContent()}
        </motion.div>
      </div>
    </div>
  );
}

function InputField({ label, name, value, onChange, placeholder }: any) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-bold text-slate-600 dark:text-slate-400 ml-1">{label}</label>
      <input 
        type="text" 
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full px-5 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-slate-800 dark:text-white font-medium"
      />
    </div>
  );
}

function AnalysisResult({ isAnalyzing, result, language }: any) {
  return (
    <AnimatePresence>
      {isAnalyzing && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="flex flex-col items-center gap-4 py-8"
        >
          <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
          <p className="text-emerald-600 dark:text-emerald-400 font-bold animate-pulse">{getTranslation(language, 'runningAI')}</p>
        </motion.div>
      )}

      {result && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`bg-white dark:bg-slate-800 rounded-3xl p-8 shadow-2xl border-2 ${result.status === 'error' ? 'border-red-500/30' : 'border-emerald-500/20'}`}
        >
          <div className="flex items-center gap-3 mb-6">
            <div className={`p-2 rounded-xl ${result.status === 'error' ? 'bg-red-100 text-red-500' : 'bg-emerald-100 text-emerald-500'}`}>
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-black tracking-tight">{result.title}</h3>
          </div>
          
          <div className="prose dark:prose-invert max-w-none">
            <p className="text-lg text-slate-700 dark:text-slate-300 mb-8 leading-relaxed whitespace-pre-wrap font-medium">
              {result.message}
            </p>
          </div>

          {result.data && result.data.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {result.data.map((item: any, i: number) => (
                <div key={i} className="p-5 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-700/50 hover:border-emerald-500/30 transition-all">
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mb-2">{item.label}</div>
                  <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{item.value}</div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

import React, { useState, useEffect } from 'react';
import { 
  UploadCloud, Scan, RefreshCw, Volume2, Download,
  AlertTriangle, Cpu, ShieldCheck, Stethoscope,
  ArrowLeft, Check
} from 'lucide-react';
import { RICE_DISEASES } from '../constants/diseasesData';
import { TRANSFER_LEARNING_MODELS } from '../constants/modelsData';
import { Language, ModelAvailability, ModelType, PredictionResult, RiceDisease } from '../types';
import { getTranslation } from '../constants/translations';
import { GradCamViewer } from '../components/disease/GradCamViewer';
import confetti from 'canvas-confetti';

interface DetectionViewProps {
  initialDisease?: RiceDisease | null;
  language: Language;
  voiceEnabled: boolean;
  setCurrentView: (view: string) => void;
}

interface PredictionResponse {
  disease: string;
  confidence: number;
  top3: { disease: string; probability: number }[];
  inference_ms: number;
}

export const DetectionView: React.FC<DetectionViewProps> = ({
  initialDisease,
  language,
  voiceEnabled,
  setCurrentView
}) => {
  const [selectedModel, setSelectedModel] = useState<ModelType>('ResNet50');
  const [modelAvailability, setModelAvailability] = useState<ModelAvailability[] | null>(null);
  const [modelAvailabilityError, setModelAvailabilityError] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(initialDisease?.sampleImages[0]?.url || null);
  const [targetDisease, setTargetDisease] = useState<RiceDisease | null>(initialDisease || null);
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisStage, setAnalysisStage] = useState('');
  
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [predictionError, setPredictionError] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  useEffect(() => {
    let active = true;
    fetch('http://127.0.0.1:8000/models')
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Model status request failed (${response.status}).`);
        }
        return response.json() as Promise<{ models: ModelAvailability[] }>;
      })
      .then((data) => {
        if (active) setModelAvailability(data.models);
      })
      .catch((error: unknown) => {
        if (active) {
          setModelAvailabilityError(
            error instanceof Error ? error.message : 'Could not load model availability.'
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  // If initialDisease changes from parent props
  useEffect(() => {
    if (initialDisease) {
      setTargetDisease(initialDisease);
      setPreviewImage(initialDisease.sampleImages[0]?.url || null);
      setPrediction(null);
    }
  }, [initialDisease]);

  // Handle file drop / select
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setPreviewImage(url);
      // Store the uploaded File object for backend inference
      setUploadedFile(file);
      // Clear previous prediction (if any). Do not assign a random disease.
      setPrediction(null);
      setPredictionError(null);
    }
  };

  // Run AI Transfer Learning Inference Pipeline (calls backend /predict)
  const runDiagnostics = async () => {
    // Backend requires multipart/form-data with a single `file` field
    if (!uploadedFile || !previewImage) return;

    setIsAnalyzing(true);
    setPredictionError(null);
    setAnalysisProgress(10);
    setAnalysisStage('Uploading image to inference server...');

    try {
      const form = new FormData(); 
      // Only append the uploaded file field
      form.append('file', uploadedFile);
      form.append('model_name', selectedModel);

      setAnalysisProgress(30);
      setAnalysisStage('Awaiting prediction from model...');

      const resp = await fetch('http://127.0.0.1:8000/predict', {
        method: 'POST',
        body: form
      });

      if (!resp.ok) {
        const errorData: { detail?: string } = await resp.json();
        throw new Error(
          errorData.detail || `Prediction server responded ${resp.status} ${resp.statusText}.`
        );
      }

      setAnalysisProgress(65);
      setAnalysisStage('Processing results...');

      const data: PredictionResponse = await resp.json();
      if (
        typeof data.disease !== 'string' ||
        typeof data.confidence !== 'number' ||
        !Array.isArray(data.top3) ||
        typeof data.inference_ms !== 'number'
      ) {
        throw new Error('The prediction server returned an invalid response.');
      }

      const predictedLabel = data.disease.trim();
      const confidencePercent = data.confidence * 100;

      // Map the backend label to the corresponding frontend disease entry.
      const labelMapping: Record<string, string> = {
        'bacterial blight': 'Bacterial Blight',
        'brown spot': 'Brown Spot',
        healthy: 'Healthy',
        hispa: 'Hispa',
        'leaf blast': 'Leaf Blast',
        'leaf scald': 'Leaf Scald',
        'leaf smut': 'Leaf Smut',
        'narrow brown spot': 'Narrow Brown Spot',
        'neck blast': 'Neck Blast',
        tungro: 'Tungro'
      };
      const targetLabel = labelMapping[predictedLabel.toLowerCase()] || predictedLabel;

      const mappedDisease = RICE_DISEASES.find(
        (rd) => rd.nameEn === targetLabel
      );

      if (!mappedDisease) {
        console.info('No disease profile is available for backend label:', predictedLabel);
      }

      const mappedPrediction: PredictionResult = {
        id: `PRED-${Date.now()}`,
        timestamp: new Date().toISOString(),
        imageUrl: previewImage,
        disease: mappedDisease ?? null,
        diseaseName: predictedLabel,
        confidence: Number(confidencePercent.toFixed(2)),
        modelUsed: selectedModel,
        inferenceTimeMs: data.inference_ms,
        topProbabilities: data.top3.map((item) => ({
          diseaseName: item.disease,
          probability: Number((item.probability * 100).toFixed(2))
        }))
      };

      setAnalysisProgress(100);
      setAnalysisStage('Prediction complete');
      setPrediction(mappedPrediction);
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
    } catch (err: unknown) {
      console.error('Prediction API error', err);
      setAnalysisProgress(0);
      setAnalysisStage('Prediction failed');
      setPredictionError(
        err instanceof TypeError
          ? 'Could not reach the prediction backend at http://127.0.0.1:8000. Make sure the backend is running and try again.'
          : err instanceof Error
          ? `Prediction failed: ${err.message}`
          : 'Prediction failed due to an unexpected error.'
      );
      setPrediction(null);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Speech Synthesizer for Voice Assistant
  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (speaking) {
      setSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === 'bn' ? 'bn-BD' : 'en-US';
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  // Trigger PDF Report Download Simulation
  const downloadReport = () => {
    if (!prediction) return;
    const diseaseProfile = prediction.disease;
    const reportText = `
=====================================================
AGRISCAN AI - RICE LEAF DISEASE DIAGNOSTIC REPORT
BSc Software Engineering Thesis Project Prototype
=====================================================

Diagnostic ID: ${prediction.id}
Date/Time: ${new Date().toLocaleString()}
Selected Model: ${prediction.modelUsed}
Inference Latency: ${prediction.inferenceTimeMs} ms

DIAGNOSIS VERDICT:
------------------
Disease Name: ${prediction.diseaseName}${diseaseProfile ? ` (${diseaseProfile.nameBn})` : ''}
${diseaseProfile ? `Scientific Pathogen: ${diseaseProfile.scientificName}` : 'No treatment profile is available for this model class.'}
Confidence Score: ${prediction.confidence}%

CHEMICAL TREATMENT:
-------------------
${diseaseProfile?.treatment.chemical.map(c => `- ${c.name} | Dosage: ${c.dosage}`).join('\n') || 'No treatment profile available.'}

ORGANIC REMEDY:
---------------
${diseaseProfile?.treatment.organic.map(o => `- ${o.name} | Recipe: ${o.recipe}`).join('\n') || 'No treatment profile available.'}

PREVENTION GUIDELINES:
----------------------
${diseaseProfile?.preventionEn.map(p => `• ${p}`).join('\n') || 'No prevention profile available.'}
=====================================================
    `;

    const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `AgriScan_Report_${prediction.id}.txt`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Page Title */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 pb-4 border-b border-slate-200">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-3 py-1 rounded-lg bg-green-50 text-green-700 border border-green-200 font-bold text-xs uppercase tracking-wider">
                AI Diagnostic Studio
              </span>
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900 font-sans mt-2 tracking-tight">
              {getTranslation(language, 'uploadHeader')}
            </h1>
          </div>

          <button
            onClick={() => setCurrentView('home')}
            className="mt-4 sm:mt-0 text-xs font-bold text-slate-600 hover:text-green-600 flex items-center space-x-1"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Overview</span>
          </button>
        </div>

        {/* WORKSPACE GRID */}
        {!prediction ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Col: Upload Zone & Sample Picker (Col 7) */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Drag and Drop Zone */}
              <div className="bg-white p-6 sm:p-8 rounded-2xl border-2 border-dashed border-slate-300 hover:border-green-500 transition-all text-center shadow-xs relative">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                />

                {previewImage ? (
                  <div className="relative aspect-video max-h-72 rounded-2xl overflow-hidden bg-slate-900 mx-auto shadow-md">
                    <img
                      src={previewImage}
                      alt="Selected Leaf"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setPreviewImage(null);
                        setUploadedFile(null);
                        setPredictionError(null);
                        setTargetDisease(null);
                      }}
                      className="absolute top-3 right-3 bg-slate-950/80 text-white text-xs px-3 py-1.5 rounded-xl z-20 hover:bg-red-600 transition-colors"
                    >
                      Remove Photo
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4 py-6">
                    <div className="w-16 h-16 rounded-2xl bg-green-50 text-green-600 border border-green-200 flex items-center justify-center mx-auto shadow-xs">
                      <UploadCloud className="w-8 h-8" />
                    </div>
                    <div>
                      <p className="text-base font-bold text-slate-800">
                        {getTranslation(language, 'uploadInstruction')}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        JPG, PNG, WEBP up to 10MB (Optimal: 224x224 RGB Leaf Photo)
                      </p>
                    </div>
                    <div className="flex items-center justify-center space-x-3 pt-2">
                      <span className="px-5 py-2.5 rounded-xl bg-green-600 text-white font-bold text-xs shadow-md shadow-green-200">
                        Browse Device Files
                      </span>
                      <span className="text-xs text-slate-400">or use camera</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Sample Images Quick Launcher */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
                  Or Test Instantly With Pre-Verified Field Samples:
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {RICE_DISEASES.map((d) => (
                    <button
                      key={d.id}
                      disabled={!d.sampleImages[0]}
                      onClick={() => {
                        setTargetDisease(d);
                        setPreviewImage(d.sampleImages[0]?.url || null);
                        setUploadedFile(null);
                      }}
                      className={`p-2 rounded-xl border text-left transition-all flex items-center space-x-2 ${
                        targetDisease?.id === d.id
                          ? 'border-green-500 bg-green-50/60 ring-2 ring-green-500/20'
                          : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                      } ${d.sampleImages[0] ? '' : 'opacity-60 cursor-not-allowed'}`}
                    >
                      {d.sampleImages[0] ? (
                        <img
                          src={d.sampleImages[0].url}
                          alt={d.nameEn}
                          className="w-10 h-10 rounded-lg object-cover shrink-0"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-slate-200 shrink-0" />
                      )}
                      <div className="truncate">
                        <div className="text-xs font-bold text-slate-900 truncate">
                          {language === 'bn' ? d.nameBn : d.nameEn}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {d.sampleImages[0] ? d.category : `${d.category} · no sample image`}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Right Col: Model Settings & Run Execution (Col 5) */}
            <div className="lg:col-span-5 space-y-6">
              
              <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                <div>
                  <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                    {getTranslation(language, 'selectModel')}
                  </label>
                  <div className="space-y-2">
                    {TRANSFER_LEARNING_MODELS.map((model) => {
                      const availability = modelAvailability?.find((entry) => entry.name === model.name);
                      const isSelected = selectedModel === model.name;
                      return (
                        <button
                          key={model.name}
                          type="button"
                          disabled={!availability?.available}
                          onClick={() => setSelectedModel(model.name)}
                          className={`w-full p-3 rounded-xl border text-left transition-all flex items-center justify-between ${
                            isSelected
                              ? 'border-green-600 bg-green-50/80 ring-1 ring-green-600'
                              : 'border-slate-200 hover:bg-slate-50'
                          } ${availability?.available ? '' : 'opacity-70 cursor-not-allowed'}`}
                        >
                          <div className="flex items-center space-x-3">
                            <Cpu className={`w-5 h-5 ${isSelected ? 'text-green-600' : 'text-slate-400'}`} />
                            <div>
                              <div className="text-xs font-bold text-slate-900">
                                {model.name === 'ResNet50'
                                  ? 'ResNet50 — Best (91.62%) — Active'
                                  : `${model.name} — Trained`}
                              </div>
                              <div className="text-[10px] text-slate-500">
                                Test accuracy: {model.accuracy.toFixed(2)}%
                              </div>
                              {availability && !availability.available && (
                                <div className="text-[10px] text-amber-700">
                                  Model file not placed yet — place {model.modelFile} in ai/model/ to enable live prediction
                                </div>
                              )}
                              {!availability && !modelAvailabilityError && (
                                <div className="text-[10px] text-slate-500">Checking model file...</div>
                              )}
                            </div>
                          </div>
                          {isSelected && <span className="text-[10px] font-bold text-green-700">Selected</span>}
                        </button>
                      );
                    })}
                  </div>
                  {modelAvailabilityError && (
                    <p role="status" className="mt-2 text-xs text-amber-700">
                      Could not verify model files: {modelAvailabilityError}
                    </p>
                  )}
                </div>

                {/* Analysis Loading State OR Predict Button */}
                {isAnalyzing ? (
                  <div className="bg-slate-900 p-6 rounded-2xl text-white space-y-4 text-center">
                    <RefreshCw className="w-8 h-8 text-green-400 animate-spin mx-auto" />
                    <div>
                      <p className="text-sm font-bold text-green-300">
                        {getTranslation(language, 'predicting')}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">{analysisStage}</p>
                    </div>
                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-green-500 h-full transition-all duration-300"
                        style={{ width: `${analysisProgress}%` }}
                      ></div>
                    </div>
                  </div>
                ) : (
                  <button
                    disabled={!uploadedFile}
                    onClick={runDiagnostics}
                    className={`w-full py-3.5 px-6 rounded-xl font-bold text-base transition-all flex items-center justify-center space-x-3 shadow-lg ${
                      uploadedFile
                        ? 'bg-green-600 hover:bg-green-700 text-white shadow-green-200 active:scale-98'
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <Scan className="w-5 h-5" />
                    <span>{getTranslation(language, 'btnPredict')}</span>
                  </button>
                )}
                {predictionError && (
                  <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {predictionError}
                  </p>
                )}

              </div>

            </div>

          </div>
        ) : (
          /* RESULT VIEW VIEWPORT */
          <div className="space-y-8">
            
            {/* Top Banner Card */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              
              <div className="space-y-2 max-w-xl">
                <div className="flex items-center space-x-2">
                  <span className="px-2.5 py-1 rounded-md bg-red-100 text-red-700 text-[10px] font-bold uppercase tracking-wider">
                    Model Prediction
                  </span>
                  <span className="text-xs text-slate-400 italic">
                    Diagnostic ID: <strong className="text-slate-700 font-mono">{prediction.id}</strong>
                  </span>
                </div>

                <h2 className="text-3xl sm:text-4xl font-black text-slate-900 leading-tight font-sans">
                  {language === 'bn' && prediction.disease
                    ? prediction.disease.nameBn
                    : prediction.diseaseName}
                </h2>

                <p className="text-xs text-slate-500 leading-relaxed">
                  {prediction.disease
                    ? <>Caused by <strong className="text-slate-700 italic">{prediction.disease.scientificName}</strong>, typically characterized by leaf lesions and reduced photosynthetic activity.</>
                    : 'No detailed disease profile is available for this model class.'}
                </p>
              </div>

              <div className="text-right shrink-0 flex flex-col items-center sm:items-end">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-2">Confidence Score</span>
                <div className="inline-flex items-center justify-center w-24 h-24 rounded-full border-[6px] border-green-600 bg-green-50/30">
                  <span className="text-2xl font-black text-slate-900">{prediction.confidence}<span className="text-sm">%</span></span>
                </div>
              </div>

            </div>

            {/* Actions Bar: Voice Synthesizer & Download PDF */}
            <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
              
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => speakText(
                    prediction.disease
                      ? `Diagnosis: ${prediction.diseaseName}. Severity: ${prediction.disease.severity}. Chemical Treatment: ${prediction.disease.treatment.chemical[0]?.name || 'None'}`
                      : `Diagnosis: ${prediction.diseaseName}. No detailed disease profile is available.`
                  )}
                  className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-2 transition-all ${
                    speaking
                      ? 'bg-amber-500 text-white animate-pulse'
                      : 'bg-green-50 text-green-700 border border-green-200 hover:bg-green-100'
                  }`}
                >
                  <Volume2 className="w-4 h-4 text-green-600" />
                  <span>{speaking ? 'Stop Voice Narration' : getTranslation(language, 'listenAudio')}</span>
                </button>

                <button
                  onClick={downloadReport}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition-colors flex items-center space-x-2 shadow-xs"
                >
                  <Download className="w-4 h-4 text-green-400" />
                  <span>{getTranslation(language, 'downloadPdf')}</span>
                </button>
              </div>

              <button
                onClick={() => setPrediction(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-100 transition-colors flex items-center space-x-1.5"
              >
                <RefreshCw className="w-4 h-4" />
                <span>{getTranslation(language, 'btnTryAnother')}</span>
              </button>

            </div>

            {/* MAIN DIAGNOSTIC GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left Column: Visuals & Grad-CAM Heatmap (Col 5) */}
              <div className="lg:col-span-5 space-y-6">
                
                {/* Grad-CAM Heatmap Viewer */}
                <GradCamViewer
                  imageUrl={prediction.imageUrl}
                  diseaseName={prediction.diseaseName}
                />

                {/* Top Probability Distribution */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Model Output Class Probabilities
                  </h4>
                  {prediction.topProbabilities.map((prob, i) => (
                    <div key={i} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-800">{prob.diseaseName}</span>
                        <span className="text-green-700 font-mono">{prob.probability.toFixed(2)}%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-green-600 h-full rounded-full"
                          style={{ width: `${prob.probability}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>

              </div>

              {/* Right Column: Symptoms & Comprehensive Treatment Advisory (Col 7) */}
              {prediction.disease && (
                <div className="lg:col-span-7 space-y-6">
                
                {/* Symptoms & Causes */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                  <h3 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
                    <AlertTriangle className="w-5 h-5 text-amber-500" />
                    <span>{getTranslation(language, 'symptoms')}</span>
                  </h3>
                  
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                    {(language === 'bn' ? prediction.disease.symptomsBn : prediction.disease.symptomsEn).map((sym, idx) => (
                      <li key={idx} className="flex items-start space-x-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                        <Check className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                        <span>{sym}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Recommended Treatments */}
                <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-6">
                  
                  <div className="flex items-center space-x-2 pb-3 border-b border-slate-100">
                    <Stethoscope className="w-6 h-6 text-green-600" />
                    <h3 className="text-xl font-bold text-slate-900">
                      {getTranslation(language, 'treatmentTitle')}
                    </h3>
                  </div>
                  {prediction.disease.treatmentDraftPending && (
                    <p className="text-[10px] font-semibold text-amber-700">
                      Treatment advice — draft, pending verification
                    </p>
                  )}
                  {prediction.disease.treatmentDraftPending &&
                    prediction.disease.nameEn === 'Leaf Smut' && (
                      <p className="text-xs text-slate-600">No chemical spray is recommended.</p>
                    )}
                  {prediction.disease.treatmentDraftPending &&
                    prediction.disease.treatment.chemical.length === 0 &&
                    prediction.disease.nameEn !== 'Leaf Smut' && (
                      <p className="text-xs text-slate-600">
                        Treatment source text is pending thesis Table 5.5.
                      </p>
                    )}

                  {/* Chemical Treatments */}
                  {prediction.disease.treatment.chemical.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-blue-50 flex-shrink-0 flex items-center justify-center text-blue-600">
                          <Stethoscope className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-bold text-sm text-slate-800">
                            {getTranslation(language, 'chemicalTreatment')}
                          </h4>
                          <p className="text-xs text-slate-500">Treatment application details</p>
                        </div>
                      </div>
                      {prediction.disease.treatment.chemical.map((chem, idx) => (
                        <div key={idx} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
                          <div className="font-bold text-slate-900 text-sm">{chem.name}</div>
                                  <div><strong>Dosage:</strong> {chem.dosage}</div>
                          <div className="text-slate-600"><strong>Timing:</strong> {chem.timing}</div>
                                  {chem.precautions && <div className="text-amber-800 font-medium">⚠️ {chem.precautions}</div>}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Organic Treatments */}
                  {prediction.disease.treatment.organic.length > 0 && (
                    <div className="space-y-3 pt-2">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-green-50 flex-shrink-0 flex items-center justify-center text-green-600">
                          <Check className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-bold text-sm text-slate-800">
                            {getTranslation(language, 'organicTreatment')}
                          </h4>
                          <p className="text-xs text-slate-500">Bio-pesticides and natural crop remedies</p>
                        </div>
                      </div>
                      {prediction.disease.treatment.organic.map((org, idx) => (
                        <div key={idx} className="p-4 bg-green-50/50 rounded-xl border border-green-200 space-y-2 text-xs">
                          <div className="font-bold text-slate-900 text-sm">{org.name}</div>
                          <div><strong>Preparation:</strong> {org.recipe}</div>
                          {org.frequency && <div className="text-slate-600"><strong>Frequency:</strong> {org.frequency}</div>}
                        </div>
                      ))}
                    </div>
                  )}
                  {prediction.disease.treatment.sources && (
                    <p className="text-[10px] leading-relaxed text-slate-500">
                      {prediction.disease.treatment.sources}
                    </p>
                  )}

                </div>

                {/* Prevention Guidelines */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                  <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
                    <ShieldCheck className="w-5 h-5 text-green-600" />
                    <span>{getTranslation(language, 'preventionTitle')}</span>
                  </h3>
                  <ul className="space-y-2 text-xs text-slate-600">
                    {(language === 'bn' ? prediction.disease.preventionBn : prediction.disease.preventionEn).map((prev, i) => (
                      <li key={i} className="flex items-start space-x-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 mt-1.5 shrink-0"></span>
                        <span>{prev}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                </div>
              )}
              {!prediction.disease && (
                  <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
                    Detailed symptoms and treatment guidance are not available for this predicted class.
                  </div>
              )}

              </div>

            </div>

        )}

      </div>
    </div>
  );
};

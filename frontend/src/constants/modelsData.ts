import { ModelMetrics } from '../types';

export const TRANSFER_LEARNING_MODELS: ModelMetrics[] = [
  {
    name: 'ResNet50',
    accuracy: 91.62,
    bestValidationAccuracy: 92.21,
    bestValidationEpoch: 30,
    testLoss: 0.2399,
    modelFile: 'rice_leaf_model.keras',
    description: 'Retrained ResNet50 connected to the prediction backend.'
  },
  {
    name: 'EfficientNet-B0',
    accuracy: 90.22,
    bestValidationAccuracy: 90.54,
    bestValidationEpoch: 26,
    modelFile: 'efficientnetb0_best.keras',
    description: 'Measured test accuracy after 30 training epochs.'
  },
  {
    name: 'MobileNetV3',
    accuracy: 88.48,
    bestValidationAccuracy: 89.64,
    modelFile: 'mobilenetv3_best.keras',
    description: 'Measured test accuracy after 30 training epochs.'
  },
  {
    name: 'Xception',
    accuracy: 86.62,
    bestValidationAccuracy: 87.36,
    bestValidationEpoch: 26,
    modelFile: 'xception_best.keras',
    description: 'Measured test accuracy after 30 training epochs.'
  },
  {
    name: 'DenseNet121',
    accuracy: 86.3,
    bestValidationAccuracy: 87.36,
    modelFile: 'densenet121_best.keras',
    description: 'Measured test accuracy after 30 training epochs.'
  },
  {
    name: 'InceptionV3',
    accuracy: 85.3,
    bestValidationAccuracy: 84.75,
    bestValidationEpoch: 23,
    modelFile: 'inceptionv3_best.keras',
    description: 'Measured test accuracy after 30 training epochs.'
  }
];

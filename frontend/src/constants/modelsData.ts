import { ModelMetrics } from '../types';

export const TRANSFER_LEARNING_MODELS: ModelMetrics[] = [
  {
    name: 'ResNet50',
    accuracy: 91.62,
    validationAccuracy: 92.21,
    bestEpoch: 30,
    testLoss: 0.2399,
    description: 'Retrained ResNet50 connected to the prediction backend.'
  },
  {
    name: 'EfficientNet-B0',
    accuracy: 90.22,
    description: 'Measured test accuracy after 30 training epochs.'
  },
  {
    name: 'MobileNetV3',
    accuracy: 88.48,
    description: 'Measured test accuracy after 30 training epochs.'
  },
  {
    name: 'Xception',
    accuracy: 86.62,
    description: 'Measured test accuracy after 30 training epochs.'
  },
  {
    name: 'DenseNet121',
    accuracy: 86.3,
    description: 'Measured test accuracy after 30 training epochs.'
  },
  {
    name: 'InceptionV3',
    accuracy: 85.3,
    description: 'Measured test accuracy after 30 training epochs.'
  }
];

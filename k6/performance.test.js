import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  scenarios: {},
};

const testType = __ENV.TYPE || 'load';

if (testType === 'load') {
  // Load Test: usuarios esperados en producción por 10 minutos con ramp-up de 5 min
  options.scenarios.load_test = {
    executor: 'ramping-vus',
    startVUs: 0,
    stages: [
      { duration: '5m', target: 50 }, // Ramp-up a 50 usuarios
      { duration: '10m', target: 50 }, // Mantener carga por 10 minutos
      { duration: '2m', target: 0 },  // Ramp-down (limpieza)
    ],
  };
} else if (testType === 'stress') {
  // Stress Test: aumentar usuarios progresivamente para encontrar el cuello de botella
  options.scenarios.stress_test = {
    executor: 'ramping-vus',
    startVUs: 0,
    stages: [
      { duration: '2m', target: 100 },
      { duration: '5m', target: 100 },
      { duration: '2m', target: 200 },
      { duration: '5m', target: 200 },
      { duration: '2m', target: 300 },
      { duration: '5m', target: 300 },
      { duration: '5m', target: 0 }, // Recuperación
    ],
  };
} else if (testType === 'spike') {
  // Spike Test: pico repentino de 10x el tráfico normal por 1 minuto
  options.scenarios.spike_test = {
    executor: 'ramping-vus',
    startVUs: 0,
    stages: [
      { duration: '10s', target: 50 }, // Tráfico normal
      { duration: '10s', target: 500 }, // SPIKE: 10x repentino
      { duration: '1m', target: 500 }, // Mantener el pico por 1 minuto
      { duration: '10s', target: 50 }, // Volver a la normalidad
      { duration: '10s', target: 0 },   // Ramp-down
    ],
  };
} else if (testType === 'soak') {
  // Soak Test (Endurance): carga normal por 2 horas para detectar fugas de memoria (memory leaks)
  options.scenarios.soak_test = {
    executor: 'ramping-vus',
    startVUs: 0,
    stages: [
      { duration: '2m', target: 50 }, // Ramp-up
      { duration: '2h', target: 50 }, // Mantener estable por 2 horas
      { duration: '2m', target: 0 },  // Ramp-down
    ],
  };
}

export default function () {
  const BASE_URL = 'http://127.0.0.1:3000';

  // Simulamos un usuario visitando la página principal del feed
  const resPosts = http.get(`${BASE_URL}/api/posts?limit=10`);
  
  check(resPosts, {
    'posts fetched successfully (status 200)': (r) => r.status === 200,
    'response time is acceptable (< 500ms)': (r) => r.timings.duration < 500,
  });
  
  // Simulamos un breve tiempo de lectura del usuario antes de la próxima acción
  sleep(1);
}

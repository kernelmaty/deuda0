# PLAN CERO: Base de producto lista para MVP

## 1. Descripcion completa del producto

PLAN CERO es un coach financiero automatico para salir de deudas en Latinoamerica. No se comporta como un tracker generico: el usuario no entra a mirar graficos, entra a recibir una decision simple.

Promesa central:

> "Hoy te decimos que pagar, cuanto puedes gastar y cual es el siguiente paso para volver a cero."

Usuario objetivo:

- Personas de 18 a 40 anos con tarjetas, prestamos, cuotas o deuda informal.
- Ingresos variables, informales o ajustados.
- Poco conocimiento financiero y alto estres.
- Contexto de inflacion, pagos minimos, cuotas y credito usado como financiamiento.

Principios de producto:

- Decision antes que visualizacion.
- Lenguaje simple, directo y sin culpa.
- Planes flexibles porque el ingreso LATAM cambia mes a mes.
- Inflacion incorporada como riesgo: si sobra dinero, conviene decidir rapido si se usa para deuda, emergencia o gasto esencial.
- El pago minimo se trata como obligacion, no como estrategia.

## 2. Funcionalidades MVP

### Onboarding

Inputs:

- Pais y moneda.
- Ingreso fijo o variable.
- Rango de ingreso esperado si es variable.
- Gastos basicos mensuales.
- Deudas: tipo, monto, tasa mensual, pago minimo, fecha de vencimiento y si esta en cuotas.

Salida:

- Diagnostico inicial: deficit, equilibrio o superavit.
- Primera accion recomendada.

### Motor de decision

Calcula:

- Flujo mensual disponible = ingreso estimado - gastos basicos - pagos minimos.
- Relacion deuda/ingreso.
- Riesgo de deficit.
- Si conviene bola de nieve o avalancha.

Regla MVP:

- Si el usuario tiene poco excedente, alto estres o muchas deudas chicas, usar bola de nieve para generar victorias rapidas.
- Si hay excedente suficiente y una deuda con interes claramente mas alto, usar avalancha.
- Si el usuario esta en deficit, no se simula agresivamente: se crea plan de contencion.

### Plan de salida de deuda

Entrega:

- Orden de pago recomendado.
- Monto mensual recomendado.
- Mes estimado de deuda cero.
- Proyeccion mes a mes con intereses.
- Justificacion en lenguaje humano.

### Simulador

Escenarios:

- Pago extra mensual.
- Reduccion de gastos.
- Caida de ingreso.
- Pausa parcial por emergencia.

El simulador responde con impacto: meses ahorrados, intereses evitados y accion recomendada.

### Acciones diarias

Cada dia la app responde:

- Que hacer hoy.
- Cuanto puede gastar hasta el proximo ingreso.
- Si puede adelantar pago.
- Que alerta revisar.

Ejemplos de tono:

- "Hoy no adelantes pago. Guarda efectivo para cubrir comida y transporte."
- "Puedes pagar 8.000 extra a la tarjeta chica sin poner en riesgo el mes."
- "Tu gasto diario seguro es 4.200. Si pasas de eso, el plan se atrasa."

### Progreso y motivacion

- Porcentaje de deuda pagada.
- Hitos: 25%, 50%, 75%, deuda cero.
- Nivel financiero:
  - Nivel 1: Respirar
  - Nivel 2: Ordenar
  - Nivel 3: Atacar
  - Nivel 4: Liberar
  - Nivel 5: Construir

### Alertas inteligentes

- Deficit mensual.
- Riesgo por pago minimo alto.
- Interes peligroso.
- Uso de credito como ingreso.
- Gasto diario por encima del limite seguro.

## 3. UX/UI

Estilo: minimalista, claro, accionable. La pantalla principal debe mostrar una decision, no una coleccion de graficos.

### Wireframes en texto

#### Onboarding

```text
[PLAN CERO]
Vamos a armar tu salida de deuda.

Ingreso mensual
[ fijo / variable ]
[ monto estimado ]

Gastos basicos
[ alquiler ] [ comida ] [ transporte ] [ servicios ] [ otros ]

Deudas
[ + Agregar deuda ]
Tipo | Saldo | Interes | Pago minimo | Vence

[ Crear mi plan ]
```

#### Dashboard principal

```text
Hoy
Paga: Tarjeta Visa
Monto recomendado: $18.000

Puedes gastar hoy:
$4.200

Estado del mes:
Superavit controlado

[ Ver plan ] [ Simular ] [ Registrar gasto ]
```

#### Plan

```text
Tu estrategia: Avalancha
Porque una deuda tiene interes muy alto y tienes excedente para atacarla.

Orden:
1. Tarjeta Visa - $120.000 - 13% mensual
2. Prestamo app - $70.000 - 8% mensual
3. Cuotas tienda - $45.000 - 0% mensual

Tiempo estimado: 9 meses
Intereses estimados: $84.300
```

#### Progreso

```text
Deuda pagada
34%
[=========----------------]

Nivel financiero:
Nivel 2 - Ordenar

Hitos
[x] 25%
[ ] 50%
[ ] 75%
[ ] Deuda cero
```

#### Acciones diarias

```text
Accion de hoy
No uses tarjeta para compras nuevas.

Puedes gastar:
$4.200 hasta manana

Si recibes ingreso extra:
Paga primero Tarjeta Visa.

Alertas:
Tu pago minimo consume 31% de tus ingresos.
```

## 4. Arquitectura tecnica

### Frontend

React Native con Expo:

- Rapido para lanzar iOS, Android y Web.
- Buen flujo de prototipado.
- TypeScript para proteger la logica financiera.

### Backend

Firebase:

- Auth: telefono, email o social login.
- Firestore: datos financieros del usuario.
- Cloud Functions: recalculo de plan, alertas y notificaciones.
- FCM/Expo: recordatorios diarios.

### Modulos

```text
App
  Screens
  Components
  Domain Engine
Firebase
  users
  debts
  plans
  dailyActions
  simulations
Cloud Functions
  recalculatePlan
  generateDailyAction
  detectRiskAlerts
```

## 5. Modelos de datos

Colecciones Firestore:

```text
users/{userId}
  country
  currency
  incomeMode
  monthlyIncomeEstimate
  incomeMin
  incomeMax
  basicMonthlyExpenses
  stressLevel
  createdAt

users/{userId}/debts/{debtId}
  type
  name
  balance
  monthlyInterestRate
  minimumPayment
  dueDay
  installmentsRemaining
  isCreditCard
  status

users/{userId}/plans/{planId}
  strategy
  monthlyAvailable
  recommendedExtraPayment
  estimatedMonths
  estimatedInterest
  rationale
  createdAt

users/{userId}/plans/{planId}/projection/{month}
  monthNumber
  payments
  balances
  interestPaid
  remainingDebt

users/{userId}/dailyActions/{date}
  safeDailySpend
  primaryAction
  canAdvancePayment
  targetDebtId
  alerts
```

## 6. Endpoints principales

En Firebase se implementan como Cloud Functions HTTPS o callable:

- `POST /onboarding/complete`: crea perfil, deudas y primer plan.
- `POST /plans/recalculate`: recalcula estrategia y proyeccion.
- `POST /simulations/run`: evalua escenarios.
- `GET /daily-action/today`: devuelve decision diaria.
- `POST /transactions/manual`: registra gasto o ingreso manual.

## 7. Logica financiera

El motor debe:

- Restar gastos basicos y pagos minimos antes de recomendar pagos extra.
- Capitalizar interes mensual sobre saldo.
- Asegurar que todas las deudas reciben pago minimo mientras estan activas.
- Aplicar pago extra a una deuda objetivo segun estrategia.
- Reasignar pagos liberados cuando una deuda se termina.
- Frenar recomendaciones agresivas si el usuario queda en deficit.

## 8. Ejemplo de flujo de usuario

1. Valentina entra con tres deudas: tarjeta, prestamo de app y cuotas de tienda.
2. Informa ingreso variable entre $450.000 y $620.000.
3. PLAN CERO usa una estimacion conservadora y detecta superavit bajo.
4. Recomienda bola de nieve porque hay una deuda pequena que puede cerrar en dos meses.
5. En el dashboard ve: "Hoy paga $12.000 extra a Prestamo app. Puedes gastar $5.500".
6. Al cerrar esa deuda, la app reasigna el pago a la tarjeta.
7. Cuando llega a 25%, desbloquea Nivel 2 - Ordenar.

## 9. Modelo de negocio

Gratis:

- Onboarding.
- Plan de deuda basico.
- Acciones diarias.
- Progreso e hitos.
- Simulador simple.

Premium:

- Simulaciones ilimitadas.
- Alertas predictivas.
- Planes por ingreso variable.
- Calendario de vencimientos.
- Exportacion PDF.
- Modo pareja/familia.
- Coach IA para renegociar deudas y armar mensajes.

## 10. Escalabilidad

Futuras features:

- Conexion con bancos y billeteras.
- IA predictiva para anticipar deficit.
- Recomendaciones de renegociacion.
- Educacion financiera en microlecciones.
- Comunidad anonima por objetivos.
- Marketplace responsable: consolidacion de deuda, seguros basicos, asesorias.

Regla de expansion:

Nunca monetizar empujando credito caro. La confianza es el activo principal.


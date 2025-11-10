function originalMensual(monto, interes, tiempo, valor, seguro) {
  let rows = [];
  let m = monto;
  const amortConst = monto / tiempo;
  let currentDateIndex = 1;
  for (let i = 1; i <= tiempo; i++) {
    const mvalor = monto * (valor/100) / 12;
    const montom = monto / 1;
    const pagoInteres = (montom + mvalor) * (interes/100);
    monto = monto - amortConst;
    const mseguro = (monto/seguro)/1000;
    const cuota = amortConst + pagoInteres + mseguro + mvalor;
    rows.push({fechaIndex: currentDateIndex, principal: amortConst, mvalor, pagoInteres, mseguro, cuota, saldo: monto});
    currentDateIndex++;
  }
  return rows;
}

function portedMensualFixed(monto, interes, tiempo, valor, seguro) {
  let rows = [];
  let currentBalance = monto;
  const amortConst = monto / tiempo;
  let currentDateIndex = 1;
  for (let i = 1; i <= tiempo; i++) {
    const mvalor = currentBalance * (valor / 100) / 12;
    const montom = currentBalance / 1;
    const pagoInteres = (montom + mvalor) * (interes / 100);
    // subtract amortization first for seguro
    currentBalance = currentBalance - amortConst;
    const mseguro = (currentBalance / seguro) / 1000;
    const cuota = amortConst + pagoInteres + mseguro + mvalor;
    rows.push({fechaIndex: currentDateIndex, principal: amortConst, mvalor, pagoInteres, mseguro, cuota, saldo: currentBalance});
    currentDateIndex++;
  }
  return rows;
}

const monto = 40000;
const tiempo = 12;
const interes = 3;
const valor = 0;
const seguro = 5;

console.log('originalMensual:');
console.table(originalMensual(monto, interes, tiempo, valor, seguro));
console.log('portedMensualFixed:');
console.table(portedMensualFixed(monto, interes, tiempo, valor, seguro));

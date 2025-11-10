function originalMensual(monto, interes, tiempo, valor, seguro) {
  let rows = [];
  let m = monto;
  const amortConst = monto / tiempo;
  // month date progression not needed for values
  for (let i = 1; i <= tiempo; i++) {
    const mvalor = monto * (valor/100) / 12; // original uses "monto" variable (current m before subtract?) in aleman.js it used monto variable which is updated after computing
    const montom = monto / 1;
    const pagoInteres = (montom + mvalor) * (interes/100);
    monto = monto - amortConst;
    const mseguro = (monto/seguro)/1000;
    const cuota = amortConst + pagoInteres + mseguro + mvalor;
    rows.push({principal: amortConst, mvalor, pagoInteres, mseguro, cuota, saldo: monto});
  }
  return rows;
}

function portedMensual(monto, interes, tiempo, valor, seguro) {
  let rows = [];
  let currentBalance = monto;
  const amortConst = monto / tiempo;
  for (let i = 1; i <= tiempo; i++) {
    const mvalor = currentBalance * (valor / 100) / 12;
    const montom = currentBalance / 1;
    const pagoInteres = (montom + mvalor) * (interes / 100);
    const mseguro = (currentBalance / seguro) / 1000;
    const cuota = amortConst + pagoInteres + mseguro + mvalor;
    currentBalance = currentBalance - amortConst;
    rows.push({principal: amortConst, mvalor, pagoInteres, mseguro, cuota, saldo: currentBalance});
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
console.log('portedMensual:');
console.table(portedMensual(monto, interes, tiempo, valor, seguro));

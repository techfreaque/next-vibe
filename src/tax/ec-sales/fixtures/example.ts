const blankSupply = "<zaznam><kodStatu/><idCislo/><hodnota/><kod/></zaznam>";
const blankStock =
  "<zaznamCast2><kodStatu/><idCislo/><idCislo2/><vratenieTovaru/><oprava/></zaznamCast2>";

export const svdphExampleXml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  "<dokument><hlavicka>",
  "<identifikacneCislo><kodStatu>SK</kodStatu><dic>2020317068</dic></identifikacneCislo>",
  "<danovyUrad/>",
  "<druhSV><riadny>true</riadny><opravny/><dodatocny/></druhSV>",
  "<obdobie><mesiac>10</mesiac><stvrtrok/><rok>2026</rok></obdobie>",
  "<obchodneMeno><riadok>Example s.r.o.</riadok><riadok/><riadok/><riadok/></obchodneMeno>",
  "<adresa><ulica/><cislo/><psc/><obec>Bratislava</obec><tel/><email/></adresa>",
  "<celkovaHodnota>126</celkovaHodnota><konatel/>",
  "<datumVyhlasenia><den>05</den><mesiac>11</mesiac><rok>2026</rok></datumVyhlasenia>",
  "</hlavicka><telo><strana>",
  "<zaznam><kodStatu>DE</kodStatu><idCislo>123456789</idCislo><hodnota>126</hodnota><kod/></zaznam>",
  blankSupply.repeat(11),
  blankStock.repeat(12),
  "</strana></telo></dokument>",
].join("\n");

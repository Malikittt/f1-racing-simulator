class IndiTyres {
    constructor(type = 'Alternate', wear = 0, optimalTemp = 0, curentTemp = 0) {
        this.type = String(type);
        this.wear = Number(wear);
        this.optimalTemp = Number(optimalTemp);
        this.curentTemp = Number(curentTemp);
    }

    getGrip() {//зацеп
        let temperatureFactor = Math.max(0, 1 - (0.005 * Math.abs((this.optimalTemp - this.curentTemp))));
        let wearFactor = Math.max(0, (100 - this.wear) / 100);
        if (this.wear >= 100) { wearFactor = 0; };
        return temperatureFactor * wearFactor;
    }
}

class Engine {
    constructor(model = 't1', curentTemp = 20, optimalTemperature = 80, maxTemperature = 130, volume = 2.2, power = 0, curentRPM = 0, maxRPM = 0, weight = 0) {
        this.model = model;
        this.statusEngine = false;
        this.curentTemp = Number(curentTemp)
        this.optimalTemperature = Number(optimalTemperature);
        this.maxTemperature = Number(maxTemperature);
        this.volume = Number(volume);
        this.power = Number(power);
        this.curentRPM = Number(curentRPM);
        this.maxRPM = Number(maxRPM);
        this.weight = Number(weight);
    }

    startEngine() {//запуск движка
        this.statusEngine = true;
        return 'start job engine!';
    }

    stopEngine() {//выключение движка
        this.statusEngine = false;
        return 'STOP job engine!';
    }

    setingRPM(rpm) {// настройка диапазона оборотов от 0 - 12000
        this.curentRPM += rpm;
        this.curentRPM = Math.max(0, Math.min(this.curentRPM, this.maxRPM));
        return this.curentRPM
    }

    heatEngine() {//зависимость температуры от оборотов движка
        if (!this.statusEngine) {
            this.curentTemp = Math.max(25, this.curentTemp - 0.5);
            return;
        }
        if (this.curentRPM >= 11000 && this.curentRPM <= 12000) { this.curentTemp += 1.6 }
        else if (this.curentRPM >= 10000) { this.curentTemp += 1.4 }
        else if (this.curentRPM >= 8000) { this.curentTemp += 1.0 }
        else if (this.curentRPM >= 5000) { this.curentTemp += 0.5 }
        else if (this.curentRPM >= 1500) { this.curentTemp += 0.3 }
        else { this.curentTemp += 0.1 }

        this.curentTemp = Math.min(this.curentTemp, this.maxTemperature)
        return this.curentTemp
    }
}


class Brakes {//ТОРМОЗА
    constructor(type, curentTempBrakes = 20, wearBrakes = 0) {
        this.type = type;
        this.curentTempBrakes = Number(curentTempBrakes);
        this.wearBrakes = Number(wearBrakes);
    }

    apply(speed = 0) {//ИЗНОС ИЗ-ЗА НАГРЕВА
        this.curentTempBrakes += (speed / 100) * 5;
        this.wearBrakes += 0.01;
    }

    getEfficiency() {//ВЫНОСЛИВОСТЬ ТОРМОЗОВ
        if (this.curentTempBrakes > 800) { return 0.6 };
        if (this.curentTempBrakes > 600) { return 0.8 };
        return 1;
    }

    coolDown() { this.curentTempBrakes = Math.max(20, this.curentTempBrakes - 54) }//ОХЛАЖДЕНИЕ НА ПРЯМЫХ
}


class Car {//МАШИНА
    constructor(nameCar = 'RT1', fuel = 0, speedCar = 0, baseLapTime = 43, tyres = null, brakes = null, engin = null) {
        this.nameCar = nameCar;
        this.fuel = fuel;
        this.speedCar = speedCar;
        this.baseLapTime = baseLapTime;
        this.tyres = tyres;
        this.brakes = brakes;
        this.engine = engin;
    }

    tyresInCar(tyresOBJ = null) {//УСТАНОВКА ШИН
        if (!tyresOBJ) { return }
        this.tyres = tyresOBJ
    }

    brakesInCar(brakesOBJ = null) {//УСТАНОВКА ТОРМОЗОВ
        if (!brakesOBJ) { return }
        else { this.brakes = brakesOBJ };
    }

    engineInCar(engineOBJ = null) {//УСТАНОВКА ДВИЖКА
        if (!engineOBJ) { return }
        this.engine = engineOBJ;
    }

    applyBrakes() {
        if (!this.tyres || !this.brakes) { return }

        let powerBreaks = 15;

        this.speedCar -= powerBreaks * this.tyres.getGrip() * this.brakes.getEfficiency()

        if (this.speedCar < 150) { this.speedCar = 150 }

        this.brakes.apply(this.speedCar);
        this.tyres.wear += (this.speedCar / 1000) * (this.tyres.curentTemp / 50);
    }

    calculateLapTime() {
        let curentLapTime = this.baseLapTime;
        if (this.tyres.getGrip() > 0.9) { return this.baseLapTime }
        else if (this.tyres.getGrip() > 0.7) { return curentLapTime + 0.3 }
        else if (this.tyres.getGrip() > 0.5) { return curentLapTime + 1.5 }
        else if (this.tyres.getGrip() > 0.2) { return curentLapTime + 3 }
        return curentLapTime;
    }
}


class TelemetryStream {
    teamKit(team = null, pilot = null, engineer = null) {
        this.team = team;
        this.currentPilot = pilot;
        this.currentEngineer = engineer;
        console.log(`---команда: ${this.team} с пилотом: ${this.currentPilot} и инжинером: ${this.currentEngineer} ---`);
    }
    start(carObject) {
        let totalDistance = 0; //пройденая дистанция 
        let curentLap = 1;//круги

        this.timer = setInterval(() => {
            carObject.tyres.curentTemp = Math.max(25, carObject.tyres.curentTemp + (carObject.speedCar / 500) - 0.9);

            if (carObject.tyres.getGrip() < 0.1) {
                console.log(`--- ПИЛОТ ${this.currentPilot} ПОТЕРЯЛ УПРАВЛЕНИЕ (НЕТ ЗАЦЕПА) ---`);
                carObject.speedCar -= 10; // Резкое замедление из-за износа
            }

            if (carObject.speedCar >= 380) { carObject.speedCar = 380; }

            let positionOnTrack = totalDistance % 4023; //позиция на треке овал

            let isTurning =
                (positionOnTrack >= 1000 && positionOnTrack <= 1300) ||
                (positionOnTrack >= 3700 && positionOnTrack <= 4022);


            if (isTurning) {
                carObject.applyBrakes();
                carObject.engine.heatEngine();
            } else if (carObject.engine.statusEngine) {
                //Если прямая И мотор заведен — ГАЗУЕМ
                carObject.speedCar += 1.5;
                carObject.engine.heatEngine();
                carObject.fuel -= (carObject.speedCar / 5900);
                carObject.brakes.coolDown();
            } else { 
                // Если прямая И мотор заглох — КАТИМСЯ
                carObject.speedCar -= 0.5;
                if (carObject.speedCar < 0) carObject.speedCar = 0;
                carObject.engine.heatEngine();
                carObject.brakes.coolDown();
            }

            if (carObject.speedCar >= 380) { carObject.speedCar = 380; }
            totalDistance += (carObject.speedCar / 36);

            if (carObject.fuel <= 70) { console.log('BOX-BOX НА ДОЗОПРАВКУ!') };
            if (carObject.fuel <= 0) {
                console.log(`Инженер ${this.currentEngineer}: ${this.currentPilot}, топливо на 0 мы глохнем!`);
                clearInterval(this.timer);
                return;
            };

            if (totalDistance >= (4023 * curentLap)) { curentLap += 1; }

            if (curentLap > 1) {
                console.log(`🏁${this.currentPilot} финишировал! 🏁`);
                clearInterval(this.timer);
                return;
            }

            console.log(
                `| team: ${this.team} | pilot: ${this.currentPilot} | speed: ${carObject.speedCar.toFixed(0)} | Lap: ${curentLap} | fuel: ${carObject.fuel.toFixed(2)}L | Lap Time: ${carObject.calculateLapTime()}s |`
            )
        }, 250);
    }

    examinstionTeamKits() {
        if (!this.team || !this.currentPilot || !this.currentEngineer) {
            console.log('НЕ ПОЛНЫЙ СОСТАВ КОМАНДЫ! ДИСКВАЛ!');
            clearInterval(this.timer);
            return;
        }
    }
}

//=======================REDBUL RACING CAR======================================
let tyresRedBull = new IndiTyres('Primary', 0, 90, 55);//Шины RedBull
tyresRedBull.getGrip();

let brakesRedBull = new Brakes('carbonСomposite', 19, 0);//Tормоза RedBull
brakesRedBull.apply(340);
brakesRedBull.getEfficiency();
brakesRedBull.coolDown();

let engineRedBull = new Engine('HONDA-B99', 60, 95, 130, 2.2, 800, 20, 12000, 170.5);//ENGINE RedBull
engineRedBull.startEngine();
engineRedBull.setingRPM(12000);
engineRedBull.heatEngine();

let RedBullCar = new Car('RB10', 300, 0, 42.34, null, null, null);//Балид  RedBull
RedBullCar.tyresInCar(tyresRedBull);
RedBullCar.brakesInCar(brakesRedBull);
RedBullCar.engineInCar(engineRedBull);
RedBullCar.applyBrakes();
RedBullCar.calculateLapTime();

let telemetryStreamRB = new TelemetryStream();
telemetryStreamRB.teamKit('RedBull', 'Malik','Khadzhimurad');//СОСТАВ КОМАНДЫ
telemetryStreamRB.start(RedBullCar);
telemetryStreamRB.examinstionTeamKits();


//===============================Andretti Global CAR=========================================
let tyres_Andretti = new IndiTyres('Alternate', 10, 95, 42);//Шины Andretti
tyres_Andretti.getGrip();

let brakes_Andretti = new Brakes('carbonСomposite', 40, 5);//Tормоза Andretti
brakes_Andretti.apply(340);
brakes_Andretti.getEfficiency();
brakes_Andretti.coolDown();

let andrettiEngine = new Engine('CHEVY-V6', 50, 100, 140, 2.2, 800, 20, 11000, 180.3);//ДВИЖОК Andretti
andrettiEngine.startEngine();
andrettiEngine.setingRPM(11000);
andrettiEngine.heatEngine();

let andrettiCarLMN = new Car('LMN11', 300, 0, 43.1, null, null, null);//Балид Andretti
andrettiCarLMN.tyresInCar(tyres_Andretti);
andrettiCarLMN.brakesInCar(brakes_Andretti);
andrettiCarLMN.engineInCar(andrettiEngine);
andrettiCarLMN.applyBrakes();
andrettiCarLMN.calculateLapTime();

let telemetryStreamAndretti = new TelemetryStream();
telemetryStreamAndretti.teamKit('Andretti', 'Zainutdin', 'Shcamil');//СОСТАВ КОМАНДЫ
telemetryStreamAndretti.start(andrettiCarLMN);
telemetryStreamAndretti.examinstionTeamKits();

//============================McLAREN MCL CAR ============================================
let tyresMCL = new IndiTyres('Alternate', 0, 90, 35);//TYRES MCL
tyresMCL.getGrip();

let brakesMCL = new Brakes('carbonСomposite', 23, 0);//ТОРМОЗА MCL
brakesMCL.apply(380);
brakesMCL.getEfficiency();
brakesMCL.coolDown();

let engineMCL = new Engine('Mercedes-Benz-W21', 50, 103, 140, 2.2, 799, 30, 13000, 170)// ENGINE MCL
engineMCL.startEngine();
engineMCL.setingRPM(12000);
engineMCL.heatEngine();

let McLarenCar = new Car('MCL-17', 300, 0, 40.8, null, null, null);//CAR MCL
McLarenCar.tyresInCar(tyresMCL);
McLarenCar.brakesInCar(brakesMCL)
McLarenCar.engineInCar(engineMCL);
McLarenCar.applyBrakes();
McLarenCar.calculateLapTime();

let telemetryStreamMCL = new TelemetryStream();
telemetryStreamMCL.teamKit('McLAREN', 'Omar', 'Ibnukair');//team Kit McLAREN
telemetryStreamMCL.start(McLarenCar);
telemetryStreamMCL.examinstionTeamKits();

//=================================Ganassi Racing========================
let tyresGR12 = new IndiTyres('Alternate', 0, 90, 50);// TYRES Ganassi Racing
tyresGR12.getGrip();

let brakesGR12 = new Brakes('KARBON-KERAMIK', 30, 0);//brakes Ganassi Racing
brakesGR12.apply(345);
brakesGR12.getEfficiency();
brakesGR12.coolDown();

let engineGR12 = new Engine('HONDA - B99', 55, 90, 130, 2.2, 800, 40, 12000, 170.5);//ENGINE Ganassi Racing
engineGR12.startEngine();
engineGR12.setingRPM(11500);
engineGR12.heatEngine();

let GanassiCarGR12 = new Car('Ganassi - GR12', 320, 0, 40.1, null, null, null);//Car Ganassi Racing GR12
GanassiCarGR12.tyresInCar(tyresGR12);
GanassiCarGR12.brakesInCar(brakesGR12);
GanassiCarGR12.engineInCar(engineGR12);
GanassiCarGR12.applyBrakes();
GanassiCarGR12.calculateLapTime();

let TelemetryStreamGanassi = new TelemetryStream();
TelemetryStreamGanassi.teamKit('Ganassi Racing', 'Shapiev', 'Gadzhi');
TelemetryStreamGanassi.start(GanassiCarGR12);
TelemetryStreamGanassi.examinstionTeamKits();

//================================LADA RACING=================
let tyresLada = new IndiTyres('ДЕРЕВО', 40, 100, 10);//TYRES LADA
tyresLada.getGrip();

let brakesLada = new Brakes('КИТАЙСКИЙ-ПЛАСТИК', 5, 87);//Шины из кожи мучеников лады
brakesLada.apply(200);
brakesLada.getEfficiency();
brakesLada.coolDown();

let engineLada = new Engine('НАДЕЖДЫ НАЛОГОПЛАТЕЛЬЩИКОВ', 30, 120, 170, 2.2, 700, 0, 9000, 250.9999);// Мотор  заправляемый слезами налогоплатильщиков
engineLada.startEngine();
engineLada.setingRPM(8700);
engineLada.heatEngine();

let LADACAR = new Car('Слезы Галодранцев', 333, 0, 120, null, null, null);// Конечно можно было бы сделать лучше но будем честны..... А ЗАЧЕМ?
LADACAR.tyresInCar(tyresLada);
LADACAR.brakesInCar(brakesLada);
LADACAR.engineInCar(engineLada);
LADACAR.applyBrakes();
LADACAR.calculateLapTime();

let TelemetryStreamLADA = new TelemetryStream();
TelemetryStreamLADA.teamKit('LADA', '', 'RT2');
TelemetryStreamLADA.start(LADACAR);
TelemetryStreamLADA.examinstionTeamKits();
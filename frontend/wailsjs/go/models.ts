export namespace main {
	
	export class SensorDevice {
	    id: string;
	    name: string;
	    room: string;
	    value: number;
	    unit: string;
	    trend: string;
	
	    static createFrom(source: any = {}) {
	        return new SensorDevice(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.name = source["name"];
	        this.room = source["room"];
	        this.value = source["value"];
	        this.unit = source["unit"];
	        this.trend = source["trend"];
	    }
	}
	export class LightDevice {
	    id: string;
	    name: string;
	    room: string;
	    isOn: boolean;
	
	    static createFrom(source: any = {}) {
	        return new LightDevice(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.name = source["name"];
	        this.room = source["room"];
	        this.isOn = source["isOn"];
	    }
	}
	export class AppState {
	    lights: LightDevice[];
	    sensors: SensorDevice[];
	
	    static createFrom(source: any = {}) {
	        return new AppState(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.lights = this.convertValues(source["lights"], LightDevice);
	        this.sensors = this.convertValues(source["sensors"], SensorDevice);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	

}


import { FactoryDSP } from './dsp.js';
class FactoryProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super();const {library,parameters,seed}=options.processorOptions;
    this.engine=new FactoryDSP(sampleRate,library,parameters,seed);this.counter=0;this.alive=true;
    this.port.onmessage=event=>{if(event.data.dispose)this.alive=false;else this.engine.update(event.data);};
  }
  process(_inputs,outputs) {
    if(!this.alive)return false;
    const channels=outputs[0];if(channels?.length===2){this.engine.process(channels[0],channels[1]);this.counter+=channels[0].length;}
    if(this.counter>=sampleRate/4){this.counter=0;this.port.postMessage(this.engine.telemetry());}
    return true;
  }
}
registerProcessor('fractal-factory',FactoryProcessor);

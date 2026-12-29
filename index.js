const express = require('express');
const Alexa = require('ask-sdk-core');
const { ExpressAdapter } = require('ask-sdk-express-adapter');
const app = express();

const PlayHandler = {
  canHandle(handlerInput) {
    const type = Alexa.getRequestType(handlerInput.requestEnvelope);
    return type === 'LaunchRequest' ||
      (type === 'IntentRequest' &&
        ['PlayRadioIntent', 'AMAZON.ResumeIntent'].includes(
          Alexa.getIntentName(handlerInput.requestEnvelope)
        ));
  },
  handle(handlerInput) {
    return handlerInput.responseBuilder
      .speak('Você está ouvindo a Web Rádio Magia. Magia, sempre Magia!')
      .addAudioPlayerPlayDirective(
        'REPLACE_ALL',
        process.env.STREAM_URL,
        'radio-magia',
        0,
        null
      )
      .getResponse();
  }
};

const StopHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest' &&
      ['AMAZON.StopIntent', 'AMAZON.CancelIntent', 'AMAZON.PauseIntent'].includes(
        Alexa.getIntentName(handlerInput.requestEnvelope)
      );
  },
  handle(handlerInput) {
    return handlerInput.responseBuilder
      .addAudioPlayerStopDirective()
      .getResponse();
  }
};

const EventHandler = {
  canHandle(handlerInput) {
    const type = Alexa.getRequestType(handlerInput.requestEnvelope);
    return type.startsWith('AudioPlayer.') ||
      type === 'SessionEndedRequest';
  },
  handle(handlerInput) {
    return handlerInput.responseBuilder.getResponse();
  }
};

const skill = Alexa.SkillBuilders.custom()
  .withSkillId(process.env.SKILL_ID)
  .addRequestHandlers(PlayHandler, StopHandler, EventHandler)
  .create();

const adapter = new ExpressAdapter(skill, true, true);

app.get('/', (req, res) => {
  res.send('Web Radio Magia - Alexa');
});

app.post('/alexa', adapter.getRequestHandlers());

app.listen(process.env.PORT || 3000, '0.0.0.0');

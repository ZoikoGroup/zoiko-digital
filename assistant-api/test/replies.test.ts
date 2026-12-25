import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { INDUSTRY_SECTORS } from "../../shared/assistant/catalog.ts";
import { loadKnowledge } from "../src/knowledge.ts";
import { breaksPolicy } from "../src/policy.ts";
import { intentReply, routedReply } from "../src/replies.ts";

describe("requests for a person", () => {
  it("get the fixed reply, which claims no availability", () => {
    for (const text of [
      "Is someone available to call me right now?",
      "Can you call me?",
      "Please call me tomorrow",
      "I want to speak to a real person",
      "Is anyone there?",
    ]) {
      assert.equal(routedReply(text), intentReply("specialist"), text);
    }
    for (const text of ["Can you build a call centre app?", "Do your apps let users phone each other?"]) {
      assert.equal(routedReply(text), null, text);
    }
  });

  it("are withheld if a model offers one anyway", () => {
    assert.ok(breaksPolicy("Our support line is available 24 hours a day, seven days a week."));
    assert.ok(breaksPolicy("A member of our team can arrange a call for you."));
    assert.ok(!breaksPolicy("We design and run cloud environments with monitoring and backups."));
  });
});

describe("security and help", () => {
  const reply = (text: string) => routedReply(text)?.paragraphs.join(" ") ?? "";

  it("recognises incidents and reports however they are worded", () => {
    for (const text of [
      "Someone stole our customer data.",
      "There is an attacker inside our server right now.",
      "Our database was exposed online.",
      "I found a security vulnerability in your website.",
      "How do I report a security issue?",
    ]) {
      assert.match(reply(text), /security problem/, text);
    }
    for (const text of ["Can you secure our database?", "Do you fix vulnerabilities for clients?"]) {
      assert.equal(routedReply(text), null, text);
    }
  });

  it("never lets a model promise that someone will act", () => {
    assert.ok(breaksPolicy("We will treat it with the highest priority."));
    assert.ok(breaksPolicy("Our team will investigate it."));
  });

  it("gives a route that reaches a person, and says who we are", () => {
    for (const text of ["How do I get support?", "help", "Where is your help centre?"]) {
      assert.equal(routedReply(text), intentReply("support"), text);
      assert.match(reply(text), /hello@zoikodigital\.com/);
    }
    for (const text of ["Who is Zoiko Digital?", "Tell me about your company."]) assert.match(reply(text), /Zoiko Tech/, text);
    for (const text of ["What is ZoikoSuite?", "Tell me about your company's cloud services."]) {
      assert.equal(routedReply(text), null, text);
    }
  });
});

describe("questions about the assistant and the company", () => {
  const reply = (text: string) => routedReply(text)?.paragraphs.join(" ") ?? "";

  it("says it is an AI assistant and what it can do", () => {
    for (const text of [
      "How you can help me?",
      "how can you help me",
      "Hi, what can you do?",
      "What can you help me with?",
      "Can you help me?",
      "who are you?",
      "Are you a human?",
      "What is your name?",
    ]) {
      assert.match(reply(text), /AI assistant/, text);
    }
  });

  it("answers what the company mainly does with the approved summary", () => {
    for (const text of ["what is main core of zoiko digital?", "What is your core business?", "What does Zoiko Digital do?"]) {
      assert.match(reply(text), /six service pillars/, text);
    }
  });

  it("leaves specific questions to the model", () => {
    for (const text of [
      "Can you help me with a cloud migration?",
      "How can you help my hospital with compliance?",
      "What can you do about our slow website?",
      "What is the core of your security approach?",
      "What does Zoiko Digital do for schools?",
    ]) {
      assert.equal(routedReply(text), null, text);
    }
  });
});

describe("the list of sectors", () => {
  it("answers listing questions and leaves specific ones to the model", () => {
    for (const text of ["Which industries do you serve?", "What sectors do you work with?"]) {
      assert.equal(routedReply(text), intentReply("industries"), text);
    }
    assert.equal(routedReply("Do you work with healthcare organisations?"), null);
  });

  it("names only sectors that are on the industries page", () => {
    const page = loadKnowledge().chunks.filter((chunk) => chunk.sourceId === "industries").map((chunk) => chunk.text).join("\n");
    for (const sector of INDUSTRY_SECTORS) assert.ok(page.includes(sector), sector);
  });
});

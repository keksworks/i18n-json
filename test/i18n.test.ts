import {_, detectLang, ensureSupportedLang, init, rememberLang} from '../src/i18n.js'
import {expect} from 'chai'
import {describe} from 'mocha'
import langs from '../sample/langs.json'
import en from '../sample/en.json'

describe('i18n', () => {
  before(async () => {
    Object.defineProperty(global, 'location', {
      value: { host: 'hostname' },
      configurable: true
    });

    Object.defineProperty(global, 'document', {
      value: {
        cookie: '',
        documentElement: { setAttribute: () => {} }
      },
      configurable: true
    });

    Object.defineProperty(global, 'navigator', {
      value: { language: 'en-GB' },
      configurable: true
    });
    await init({langs, dicts: {en}})
  })

  it('translate', () => {
    expect(_('contacts.email')).to.equal('E-mail')
  })

  it('if translation fails it should return translation key', () => {
    const nonExistingKey = 'some.key.that.does.not.exist'
    expect(_(nonExistingKey)).to.equal(nonExistingKey)
  })

  it('ensureSupportedLang', () => {
    expect(ensureSupportedLang('en')).to.equal('en')
    expect(ensureSupportedLang('et')).to.equal('et')
    expect(ensureSupportedLang('??')).to.equal('en')
  })

  it('translate strings with plurals', () => {
    const dict = {
      key: 'Testing {count|zero:# a translation of zero|one:# a translation of one|two:# a translation of two|few:# a translation of few|other:# a translation of other}',
      key2: 'Testing {count|zero:nothing|one:a single translation|other:# translations but don\'t \#change this!}',
      keyNoZero: 'Testing {count|one:# translation|other:# translations}'
    }
    expect(_('key', {count: 0}, dict)).to.equal("Testing 0 a translation of zero")
    expect(_('key', {count: 1}, dict)).to.equal("Testing 1 a translation of one")
    expect(_('key', {count: 21}, dict)).to.equal("Testing 21 a translation of one")
    expect(_('key', {count: 2}, dict)).to.equal("Testing 2 a translation of two")
    expect(_('key', {count: 22}, dict)).to.equal("Testing 22 a translation of two")
    expect(_('key', {count: 3}, dict)).to.equal("Testing 3 a translation of few")
    expect(_('key', {count: 23}, dict)).to.equal("Testing 23 a translation of few")
    expect(_('key', {count: 4}, dict)).to.equal("Testing 4 a translation of other")
    expect(_('key', {count: 11}, dict)).to.equal("Testing 11 a translation of other")
    expect(_('key', {count: 12}, dict)).to.equal("Testing 12 a translation of other")
    expect(_('key', {count: 13}, dict)).to.equal("Testing 13 a translation of other")
    expect(_('key', {count: 24}, dict)).to.equal("Testing 24 a translation of other")
    expect(_('key', {count: 'abc'}, dict)).to.equal("Testing abc a translation of other")
    expect(_('key2', {count: 12}, dict)).to.equal("Testing 12 translations but don't #change this!")
    expect(_('keyNoZero', {count: 0}, dict)).to.equal("Testing 0 translations")
  })

  it('translate template with plurals and regular substitution', () => {
    const dict = {key: 'Tere {username}! You have {n|one:# message|other:# messages} since {date}'}
    expect(_('key', {n: 5, date: 'yesterday', username: 'Piret'}, dict))
      .to.equal('Tere Piret! You have 5 messages since yesterday')
  })

  it('empty token', () => {
    const dict = {key: '{n|zero:|one:one|other:# messages}'}
    expect(_('key', {n: 0}, dict)).to.equal('')
  })

  it('language is saved to cookie and url is replaced', () => {
    rememberLang('et')
    expect(document.cookie).to.contain('LANG=et')
    document.cookie = 'LANG=et'
    expect(detectLang()).to.eq('et')

    rememberLang('en')
    expect(document.cookie).to.contain('LANG=en')
    document.cookie = 'LANG=en'
    expect(detectLang()).to.eq('en')
  })
})

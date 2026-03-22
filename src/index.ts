/**
 * Consolo - A lightweight logger with optional tag prefix.
 * 
 * @example
 * ```ts
 * import { consolo } from '@yingluan/consolo'
 * 
 * consolo.withTag('@yingluan/consolo').info('This is an info message')
 * // [@yingluan/consolo] This is an info message
 * consolo.withTag('@yingluan').withTag('consolo').error('This is an error message with multiple tags')
 * // [@yingluan][consolo] This is an error message with multiple tags
 * ```
 * 
 * or if you want to create a custom Consolo instance with specific options:
 * 
 * ```ts
 * import { createConsolo } from '@yingluan/consolo'
 * 
 * const consolo = createConsolo({ isDev: process.env.NODE_ENV === 'development' })
 * consolo.withTag('custom').error('This is an error message from custom consolo')
 * // [custom] This is an error message from custom consolo
 * ```
 * 
 * @packageDocumentation
 */

/**
 * The options for configuring the Consolo instance.
 */
interface ConsoloOptions {
  /**
   * Indicates whether the consolo is in development mode.
   * 
   * When `true`, logs will be printed to the console.
   * When `false` or not provided, all logging is disabled (no-op).
   */
  isDev?: boolean
}

/**
 * Lightweight logger with optional tag prefix.
 * 
 * @remarks Logging is disabled in non-development environments.
 */
class Consolo<T extends string = string> {
  /**
   * Indicates whether the consolo is in development mode.
   * 
   * When `true`, logs will be printed to the console.
   * When `false`, all logging is disabled (no-op).
   */
  private isDev: boolean

  /**
   * Current logger tags used as log prefix.
   */
  private tag: T[]

  /**
   * Creates a Consolo instance.
   * 
   * @param options - Optional configuration for the Consolo instance.
   * @param tag - Optional tag name used as log prefix.
   */
  constructor(options: ConsoloOptions = {}, tag?: T[]) {
    this.isDev = options.isDev ?? true
    this.tag = tag || []
  }

  /**
   * Creates a new Consolo instance with a specific tag.
   * 
   * @param tag - Tag name used as log prefix.
   * 
   * @returns A new tagged Consolo instance.
   * 
   * @remarks
   * Can be chained to add multiple tags.
   * 
   * @example
   * ```ts
   * consolo.withTag('@yingluan').withTag('consolo').info('This is an info message with multiple tags')
   * // [@yingluan][consolo] This is an info message with multiple tags
   * ```
   */
  withTag(tag: T) {
    return new Consolo<T>({ isDev: this.isDev }, [...this.tag, tag])
  }

  /**
   * Gets an info logger function.
   * 
   * @returns A noop in production, or a bound console.info function in development.
   * 
   * @remarks
   * It is recommended to use tagged loggers for better log organization,
   * but untagged loggers are also supported.
   * 
   * @example
   * ```ts
   * consolo.info('This is an info message without a tag')
   * // This is an info message without a tag
   * 
   * consolo.withTag('@yingluan/consolo').info('This is an info message with a tag')
   * // [@yingluan/consolo] This is an info message with a tag
   * 
   * consolo.withTag('@yingluan').withTag('consolo').info('This is an info message with multiple tags')
   * // [@yingluan][consolo] This is an info message with multiple tags
   * ```
   */
  get info(): (...args: unknown[]) => void {
    if (!this.isDev) return () => { }

    if (this.tag.length > 0)
      return console.info.bind(console, this.tag.map(t => `[${t}]`).join(''))

    return console.info.bind(console)
  }

  /**
   * Gets an error logger function.
   * 
   * @returns A noop in production, or a bound console.error function in development.
   * 
   * @remarks
   * It is recommended to use tagged loggers for better log organization,
   * but untagged loggers are also supported.
   * 
   * @example
   * ```ts
   * consolo.error('This is an error message without a tag')
   * // This is an error message without a tag
   * 
   * consolo.withTag('@yingluan/consolo').error('This is an error message with a tag')
   * // [@yingluan/consolo] This is an error message with a tag
   * 
   * consolo.withTag('@yingluan').withTag('consolo').error('This is an error message with multiple tags')
   * // [@yingluan][consolo] This is an error message with multiple tags
   * ```
   */
  get error(): (...args: unknown[]) => void {
    if (!this.isDev) return () => { }

    if (this.tag.length > 0)
      return console.error.bind(console, this.tag.map(t => `[${t}]`).join(''))

    return console.error.bind(console)
  }
}

/**
 * Shared Consolo instance for app-wide usage.
 * 
 * @readonly
 * 
 * @example
 * ```ts
 * import { consolo } from '@yingluan/consolo'
 * 
 * consolo.withTag('@yingluan/consolo').info('This is an info message from the shared consolo')
 * // [@yingluan/consolo] This is an info message from the shared consolo
 * ```
 */
export const consolo = new Consolo()

/**
 * Creates a new Consolo instance with the specified options.
 * 
 * @typeParam T - The type of the tag string, defaulting to `string`. This allows for more specific tag types if desired.
 * 
 * @param options - Optional configuration for the Consolo instance.
 * 
 * @returns A new Consolo instance with the specified options.
 * 
 * @remarks
 * It is recommended to pass `process.env.NODE_ENV === 'development'` so that
 * bundlers can statically analyze and tree-shake logging code in production builds.
 * 
 * @example
 * ```ts
 * import { createConsolo } from '@yingluan/consolo'
 * 
 * type Scope = 'background' | 'popup' | 'content'
 * 
 * const consolo = createConsolo<Scope>({ isDev: process.env.NODE_ENV === 'development' })
 * consolo.withTag('background').info('This is an info message from custom consolo')
 * // [background] This is an info message from custom consolo
 * ```
 */
export const createConsolo = <T extends string = string>(options: ConsoloOptions = {}) => new Consolo<T>(options)

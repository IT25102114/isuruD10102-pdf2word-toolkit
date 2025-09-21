import React from 'react';
import { ArrowRight, Shield, Zap, Users } from 'lucide-react';

export default function Hero() {
  return (
    <div className="relative isolate px-6 pt-32 lg:px-8 min-h-screen flex items-center">
      <div
        className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80"
        aria-hidden="true"
      >
        <div
          className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-blue-500 to-purple-600 opacity-20 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]"
          style={{
            clipPath:
              'polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)',
          }}
        />
      </div>
      <div className="mx-auto max-w-4xl text-center">
        <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl">
          Professional PDF Tools for{' '}
          <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Every Need
          </span>
        </h1>
        <p className="mt-6 text-lg leading-8 text-gray-300">
          Convert, merge, split, compress, and secure your PDF documents with our comprehensive suite of tools. 
          Fast, secure, and completely free to use.
        </p>
        <div className="mt-10 flex items-center justify-center gap-x-6">
          <a
            href="#tools"
            className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 px-8 py-3 text-sm font-semibold text-white shadow-sm hover:from-blue-600 hover:to-purple-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 transition-all duration-200"
          >
            Get Started
            <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </a>
          <a href="#features" className="text-sm font-semibold leading-6 text-gray-300 hover:text-white transition-colors">
            Learn more <span aria-hidden="true">→</span>
          </a>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-3">
          <div className="flex flex-col items-center">
            <div className="rounded-full bg-blue-500/10 p-3 ring-1 ring-blue-500/20">
              <Shield className="h-6 w-6 text-blue-400" />
            </div>
            <h3 className="mt-4 text-sm font-semibold text-white">100% Secure</h3>
            <p className="mt-2 text-sm text-gray-400">All files processed locally</p>
          </div>
          <div className="flex flex-col items-center">
            <div className="rounded-full bg-green-500/10 p-3 ring-1 ring-green-500/20">
              <Zap className="h-6 w-6 text-green-400" />
            </div>
            <h3 className="mt-4 text-sm font-semibold text-white">Lightning Fast</h3>
            <p className="mt-2 text-sm text-gray-400">Instant processing & conversion</p>
          </div>
          <div className="flex flex-col items-center">
            <div className="rounded-full bg-purple-500/10 p-3 ring-1 ring-purple-500/20">
              <Users className="h-6 w-6 text-purple-400" />
            </div>
            <h3 className="mt-4 text-sm font-semibold text-white">User Friendly</h3>
            <p className="mt-2 text-sm text-gray-400">Simple drag & drop interface</p>
          </div>
        </div>
      </div>
      <div
        className="absolute inset-x-0 top-[calc(100%-13rem)] -z-10 transform-gpu overflow-hidden blur-3xl sm:top-[calc(100%-30rem)]"
        aria-hidden="true"
      >
        <div
          className="relative left-[calc(50%+3rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 bg-gradient-to-tr from-purple-500 to-blue-600 opacity-20 sm:left-[calc(50%+36rem)] sm:w-[72.1875rem]"
          style={{
            clipPath:
              'polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)',
          }}
        />
      </div>
    </div>
  );
}
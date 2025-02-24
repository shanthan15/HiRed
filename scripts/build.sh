#!/bin/bash

cd ./hired
npm install
CI=false npm run build
cd ../hired-server
npm install
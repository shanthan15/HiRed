#!/bin/bash

cd ./hired
rm -rf node_modules package-lock.json
npm install
CI=false npm run build
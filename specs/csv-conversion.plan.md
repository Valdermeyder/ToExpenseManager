# CSV Conversion Test Plan

## Application Overview

The migrated Next.js app converts bank CSV statement exports into Expense Manager format. The user selects a bank, uploads a CSV file, and downloads the converted CSV produced by `/api/convert`. These scenarios port the legacy TestCafe end-to-end coverage for the six supported bank fixtures.

## Test Scenarios

### 1. CSV conversion

**Seed:** `tests/seed.spec.ts`

#### 1.1. should-download-converted-csv-without-mapping-for-city

**File:** `tests/e2e/should-download-converted-csv-without-mapping-for-city.spec.ts`

**Steps:**
  1. Verify Citi is selected by default
    - expect: the Citi bank option is checked
  2. Upload `testDataCity.csv`
  3. Click "Convert & download"
    - expect: a file named `testDataCity-converted.csv` is downloaded
    - expect: the downloaded content matches the converted City statement
    - expect: a success status announces `Downloaded testDataCity-converted.csv`

#### 1.2. should-download-converted-csv-without-mapping-for-monobank

**File:** `tests/e2e/should-download-converted-csv-without-mapping-for-monobank.spec.ts`

**Steps:**
  1. Select Monobank
  2. Upload `testDataMonobank.csv`
  3. Click "Convert & download"
    - expect: a file named `testDataMonobank-converted.csv` is downloaded
    - expect: the downloaded content matches the converted Monobank statement
    - expect: a success status announces `Downloaded testDataMonobank-converted.csv`

#### 1.3. should-download-converted-csv-without-mapping-for-pekao

**File:** `tests/e2e/should-download-converted-csv-without-mapping-for-pekao.spec.ts`

**Steps:**
  1. Select Pekao
  2. Upload `testDataPekao.csv`
  3. Click "Convert & download"
    - expect: a file named `testDataPekao-converted.csv` is downloaded
    - expect: the downloaded content matches the converted Pekao statement
    - expect: a success status announces `Downloaded testDataPekao-converted.csv`

#### 1.4. should-download-converted-csv-without-mapping-for-santander

**File:** `tests/e2e/should-download-converted-csv-without-mapping-for-santander.spec.ts`

**Steps:**
  1. Select Santander
  2. Upload `testDataSantander.csv`
  3. Click "Convert & download"
    - expect: a file named `testDataSantander-converted.csv` is downloaded
    - expect: the downloaded content matches the converted Santander statement
    - expect: a success status announces `Downloaded testDataSantander-converted.csv`

#### 1.5. should-download-converted-csv-without-mapping-for-velobank

**File:** `tests/e2e/should-download-converted-csv-without-mapping-for-velobank.spec.ts`

**Steps:**
  1. Select Velobank
  2. Upload `testDataVelobank.csv`
  3. Click "Convert & download"
    - expect: a file named `testDataVelobank-converted.csv` is downloaded
    - expect: the downloaded content matches the converted Velobank statement
    - expect: a success status announces `Downloaded testDataVelobank-converted.csv`

#### 1.6. should-download-converted-csv-without-mapping-for-revolut

**File:** `tests/e2e/should-download-converted-csv-without-mapping-for-revolut.spec.ts`

**Steps:**
  1. Select Revolut
  2. Upload `testDataRevolut.csv`
  3. Click "Convert & download"
    - expect: a file named `testDataRevolut-converted.csv` is downloaded
    - expect: the downloaded content matches the converted Revolut statement
    - expect: a success status announces `Downloaded testDataRevolut-converted.csv`

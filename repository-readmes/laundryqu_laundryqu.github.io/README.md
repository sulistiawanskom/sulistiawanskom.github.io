# Laundry QU

Customer-facing service portal and connected operations workspace for Laundry QU.

## Overview

The public portal helps customers explore laundry services, estimate prices, request pickup, and follow order progress. It connects to a separate staff workspace organized around the laundry order lifecycle.

## Features

- Service catalog and price estimates
- Pickup and delivery requests with OSRM-based routing
- Order tracking and loyalty tiers
- PDF e-receipts
- Ten-module staff operations workflow for orders, payments, receivables, inventory, and reporting

## Technology

- Browser-based web application
- Firebase Realtime Database for operational data
- OSRM routing integration
- PDF receipt generation

## Project links

- Live portal: [laundryqu.github.io](https://laundryqu.github.io/)
- Operations POS: [laundryqu.github.io/pos.html](https://laundryqu.github.io/pos.html)
- Repository: [laundryqu/laundryqu.github.io](https://github.com/laundryqu/laundryqu.github.io)

The staff workspace is account-protected; the public portal does not expose private operational records. Routing depends on the external OSRM service.

# Architecture

The system is the primary handler for all incoming connections.
The handler is the main entry point for the application.
The API is stable across minor version upgrades.
The configuration file is optional for local development.
The default mode is basic and suitable for most use cases.
The timeout value is a global setting shared by all workers.

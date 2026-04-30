# Introduction

It is the case that configuration is required before use.
There are several reasons why this matters.
There is no substitute for proper testing.
This is not the recommended approach for production.
That was a known limitation in the previous version.
It was unclear why the process failed silently.

The system processes requests asynchronously.
The pipeline validates inputs before dispatching them downstream.
Each component operates independently of the others.

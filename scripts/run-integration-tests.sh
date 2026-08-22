#!/bin/bash
#
# Integration Test Runner
#
# This script starts the Docker Compose test environment, runs integration tests,
# and ensures proper cleanup. It returns the appropriate exit code for CI systems.
#
# Usage: ./scripts/run-integration-tests.sh [options]
#
# Options:
#   --keep-running    Don't stop containers after tests (for debugging)
#   --rebuild         Force rebuild of Docker images
#   --verbose         Show detailed output
#

set -e

# Script directory and project root
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
COMPOSE_FILE="$PROJECT_ROOT/docker-compose.test.yml"

# Default options
KEEP_RUNNING=false
REBUILD=""
VERBOSE=false

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --keep-running)
            KEEP_RUNNING=true
            shift
            ;;
        --rebuild)
            REBUILD="--build --no-cache"
            shift
            ;;
        --verbose)
            VERBOSE=true
            shift
            ;;
        -h|--help)
            echo "Usage: $0 [options]"
            echo ""
            echo "Options:"
            echo "  --keep-running    Don't stop containers after tests (for debugging)"
            echo "  --rebuild         Force rebuild of Docker images"
            echo "  --verbose         Show detailed output"
            exit 0
            ;;
        *)
            echo "Unknown option: $1"
            exit 1
            ;;
    esac
done

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Cleanup function
cleanup() {
    local exit_code=$?

    if [ "$KEEP_RUNNING" = true ]; then
        log_warning "Keeping containers running (--keep-running flag)"
        log_info "To stop containers, run: docker compose -f $COMPOSE_FILE down -v"
        return $exit_code
    fi

    log_info "Cleaning up Docker containers and volumes..."
    docker compose -f "$COMPOSE_FILE" down -v --remove-orphans 2>/dev/null || true

    return $exit_code
}

# Set up trap for cleanup on exit
trap cleanup EXIT

# Change to project root
cd "$PROJECT_ROOT"

log_info "Starting integration test environment..."
echo ""

# Check if docker compose is available
if ! command -v docker &> /dev/null; then
    log_error "Docker is not installed or not in PATH"
    exit 1
fi

if ! docker compose version &> /dev/null; then
    log_error "Docker Compose is not available"
    exit 1
fi

# Stop any existing containers from previous runs
log_info "Stopping any existing test containers..."
docker compose -f "$COMPOSE_FILE" down -v --remove-orphans 2>/dev/null || true

# Build and start services
log_info "Building and starting Docker services..."
if [ "$VERBOSE" = true ]; then
    docker compose -f "$COMPOSE_FILE" up -d $REBUILD
else
    docker compose -f "$COMPOSE_FILE" up -d $REBUILD 2>&1
fi

# Wait for PostgreSQL to be healthy
log_info "Waiting for PostgreSQL to be ready..."
MAX_POSTGRES_WAIT=60
POSTGRES_WAIT=0
while [ $POSTGRES_WAIT -lt $MAX_POSTGRES_WAIT ]; do
    if docker compose -f "$COMPOSE_FILE" exec -T postgres-test pg_isready -U testuser -d portfolio_test > /dev/null 2>&1; then
        log_success "PostgreSQL is ready"
        break
    fi

    sleep 2
    POSTGRES_WAIT=$((POSTGRES_WAIT + 2))

    if [ "$VERBOSE" = true ]; then
        echo "  Waiting for PostgreSQL... ($POSTGRES_WAIT/$MAX_POSTGRES_WAIT seconds)"
    fi
done

if [ $POSTGRES_WAIT -ge $MAX_POSTGRES_WAIT ]; then
    log_error "PostgreSQL failed to start within $MAX_POSTGRES_WAIT seconds"
    docker compose -f "$COMPOSE_FILE" logs postgres-test
    exit 1
fi

# Wait for the application to be healthy
log_info "Waiting for application to be ready..."
MAX_APP_WAIT=120
APP_WAIT=0
while [ $APP_WAIT -lt $MAX_APP_WAIT ]; do
    # Check if the container is still running
    if ! docker compose -f "$COMPOSE_FILE" ps app-test 2>/dev/null | grep -q "running"; then
        log_error "Application container stopped unexpectedly"
        docker compose -f "$COMPOSE_FILE" logs app-test
        exit 1
    fi

    # Try to hit the health check endpoint
    if docker compose -f "$COMPOSE_FILE" exec -T app-test wget -qO- http://localhost:5000/api/publications > /dev/null 2>&1; then
        log_success "Application is ready"
        break
    fi

    sleep 3
    APP_WAIT=$((APP_WAIT + 3))

    if [ "$VERBOSE" = true ]; then
        echo "  Waiting for application... ($APP_WAIT/$MAX_APP_WAIT seconds)"
    fi
done

if [ $APP_WAIT -ge $MAX_APP_WAIT ]; then
    log_error "Application failed to start within $MAX_APP_WAIT seconds"
    echo ""
    echo "Application logs:"
    docker compose -f "$COMPOSE_FILE" logs app-test
    exit 1
fi

echo ""
log_info "Running integration tests..."
echo ""

# Run the test-runner service and capture exit code
TEST_EXIT_CODE=0
docker compose -f "$COMPOSE_FILE" run --rm test-runner || TEST_EXIT_CODE=$?

echo ""

# Report results
if [ $TEST_EXIT_CODE -eq 0 ]; then
    log_success "All integration tests passed!"
else
    log_error "Integration tests failed with exit code: $TEST_EXIT_CODE"
fi

# Exit with the test exit code (cleanup will happen via trap)
exit $TEST_EXIT_CODE

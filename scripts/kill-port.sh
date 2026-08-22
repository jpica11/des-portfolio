PORT=${PORT:-3031}

echo "Checking for processes on port $PORT..."

PID=$(lsof -ti:$PORT)

if [ -z "$PID" ]; then 
    echo "No process found running on $PORT"
    exit 0
fi

echo "Found process $PID using port $PORT"

kill -9 $PID
if [ $? -eq 0 ]; then
    echo "successfully killed process $PID on $PORT"
    # Wait for the OS to fully release the port
    sleep 1
else
    echo "Failled to kill process $PID"
    exit 1
fi
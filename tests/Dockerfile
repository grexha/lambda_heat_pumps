# Test image for the Home Assistant test suite (Python 3.14).
#
# Build once (again after a Home Assistant release, with new versions below):
#   docker build -t lambda-tests:2026.11 tests
#
# Run from the repository root:
#   docker run --rm --network none -v C:/cursor/config:/src -w /src \
#     lambda-tests:2026.11 python -m pytest tests -q -n auto -p no:cacheprovider
#
# No ports are published: the tests never listen on the host, so this cannot
# collide with a Home Assistant container running on 8123. --network none
# keeps the run off the network altogether.
FROM homeassistant/home-assistant:2026.11.2

# Pins Home Assistant to the version the test plugin was built against.
RUN pip install --no-cache-dir pytest-homeassistant==2026.11.0

# The base image starts Home Assistant; the tests need a plain shell instead.
ENTRYPOINT []
CMD ["python", "-m", "pytest", "--version"]

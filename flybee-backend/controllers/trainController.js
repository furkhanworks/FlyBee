const Train = require('../models/Train');
const { fetchLiveTrains } = require('../services/liveDataService');

// @desc    Get all trains
// @route   GET /api/trains
// @access  Public
const getTrains = async (req, res) => {
    try {
        const { from, to, date } = req.query;
        let trains = [];
        let source = 'DEMO';

        // 1. Try Live Data First
        if (from && to) {
            const liveData = await fetchLiveTrains(from, to, date);
            if (liveData) {
                for (const t of liveData) {
                    const train = new Train(t);
                    await train.save();
                    trains.push(train);
                }
                source = 'LIVE';
            }
        }

        // 2. Fallback to DB/Demo
        if (trains.length === 0) {
            let query = {};
            if (from) query.from = new RegExp(from, 'i');
            if (to) query.to = new RegExp(to, 'i');
            
            trains = await Train.find(query);

            // 3. Mock Data Generation if empty
            if (trains.length === 0 && from && to) {
                const mockTrains = [];
                const trainNames = ['Rajdhani Express', 'Shatabdi Express', 'Duronto Express', 'Vande Bharat', 'Garib Rath'];
                const classes = ['1A', '2A', '3A', 'Sleeper'];
                
                for (let i = 0; i < 5; i++) {
                    const randomName = trainNames[Math.floor(Math.random() * trainNames.length)];
                    const randomClass = classes[Math.floor(Math.random() * classes.length)];
                    const randomPrice = Math.floor(Math.random() * (4000 - 300 + 1)) + 300;
                    
                    const departure = new Date();
                    departure.setHours(Math.floor(Math.random() * 24));
                    departure.setMinutes(Math.floor(Math.random() * 60));
                    
                    const arrival = new Date(departure);
                    arrival.setHours(arrival.getHours() + 12); // 12 hour journey

                    const mockTrain = new Train({
                        trainName: randomName,
                        trainNumber: Math.floor(10000 + Math.random() * 90000).toString(),
                        classType: randomClass,
                        from: from.charAt(0).toUpperCase() + from.slice(1),
                        to: to.charAt(0).toUpperCase() + to.slice(1),
                        departureTime: departure,
                        arrivalTime: arrival,
                        price: randomPrice
                    });

                    await mockTrain.save();
                    mockTrains.push(mockTrain);
                }
                trains = mockTrains;
                source = 'DEMO';
            }
        }

        const response = trains.map(t => {
            const trainObj = t.toObject ? t.toObject() : t;
            return { ...trainObj, dataSource: source };
        });

        res.json(response);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Create a train
// @route   POST /api/trains
// @access  Private/Admin
const createTrain = async (req, res) => {
    const { trainName, trainNumber, from, to, departureTime, arrivalTime, classType, price } = req.body;
    try {
        const train = new Train({
            trainName,
            trainNumber,
            from,
            to,
            departureTime,
            arrivalTime,
            classType,
            price
        });
        const createdTrain = await train.save();
        res.status(201).json(createdTrain);
    } catch (error) {
        res.status(400).json({ message: 'Invalid train data' });
    }
};

// @desc    Delete a train
// @route   DELETE /api/trains/:id
// @access  Private/Admin
const deleteTrain = async (req, res) => {
    try {
        const train = await Train.findById(req.params.id);
        if (train) {
            await train.deleteOne();
            res.json({ message: 'Train removed' });
        } else {
            res.status(404).json({ message: 'Train not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = { getTrains, createTrain, deleteTrain };

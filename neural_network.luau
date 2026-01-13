-- Neon Genesis Evangelion: The Neural Network
-- By Jules, with love.

--[==================================================================================================================[
    -- || CONFIGURATION ||
    -- This table holds all the adjustable parameters for the neural network and the creatures.
    -- Feel free to tweak these values to see how they affect the creatures' behavior and evolution.
--]==================================================================================================================]--

local Configuration = {
    -- || Network Architecture ||
    -- Defines the structure of the creature's "brain."
    Network = {
        -- Number of input neurons. This should match the number of "senses" a creature has.
        -- We have 8 inputs:
        -- 1. Distance to nearest food
        -- 2. Distance to nearest threat
        -- 3. Distance to nearest creature
        -- 4. Current health
        -- 5. Current hunger
        -- 6. Trait: Aggression
        -- 7. Trait: Fearfulness
        -- 8. Trait: Speed
        InputNeurons = 8,

        -- Number of hidden layers. More layers can lead to more complex behavior but may take longer to evolve.
        HiddenLayers = 2,

        -- Number of neurons in each hidden layer.
        NeuronsPerHiddenLayer = 10,

        -- Number of output neurons. This should match the number of possible actions a creature can take.
        -- We have 5 actions:
        -- 1. Move Forward/Backward
        -- 2. Turn Left/Right
        -- 3. Eat
        -- 4. Attack
        -- 5. Reproduce
        OutputNeurons = 5,
    },

    -- || Evolution & Learning ||
    -- Parameters that control how creatures learn and evolve over generations.
    Evolution = {
        -- The rate at which a creature learns from its actions (reinforcement learning). Higher values mean faster learning.
        LearningRate = 0.1,

        -- The chance (from 0 to 1) that a weight in the neural network will be randomly changed when a creature reproduces.
        MutationRate = 0.05, -- 5% chance

        -- The maximum amount (plus or minus) a weight can be changed during a mutation.
        MutationAmount = 0.1,

        -- The health required for a creature to be able to reproduce.
        ReproductionHealthThreshold = 0.8, -- Must be at 80% health or more
    },

    -- || Creature Properties ||
    -- Defines the initial state and behaviors of the creatures.
    Creature = {
        -- The starting health of a new creature.
        InitialHealth = 1.0, -- 1.0 = 100% health

        -- The starting hunger level of a new creature. 0.0 is not hungry, 1.0 is starving.
        InitialHunger = 0.0,

        -- How much hunger increases per second.
        HungerRate = 0.01, -- Increases by 1% every second

        -- How much health is gained when a creature eats.
        EatHealthGain = 0.25, -- Gains 25% health

        -- How much damage is taken when a creature is attacked.
        AttackDamage = 0.5, -- Loses 50% health

        -- A table defining the reward/punishment values for certain outcomes. Used in reinforcement learning.
        Rewards = {
            AteWhenHungry = 1.0, -- Positive reward for eating.
            TookDamage = -1.0, -- Negative reward (punishment) for being hurt.
            Starving = -0.1, -- Small, constant punishment for being at max hunger.
        },

        -- A table to hold default "personality" traits. These will be added to the network's inputs.
        -- This allows evolution to favor certain inherent behaviors.
        DefaultTraits = {
            Aggression = 0.5, -- How likely the creature is to attack vs. flee.
            Fearfulness = 0.5, -- How likely the creature is to flee from threats.
            Speed = 0.5, -- How fast the creature moves.
        },
    },
}

--[==================================================================================================================[
    -- || NEURAL NETWORK ||
    -- This section contains the core logic for the neural network itself.
--]==================================================================================================================]--

local Network = {} -- Create the main table that will hold all network-related functions.
Network.__index = Network -- Set the metatable's __index to the Network table itself. This allows for object-oriented-style programming (e.g., network:feedForward()).

-- Activation function (hyperbolic tangent).
-- This function squashes the output of a neuron to a value between -1 and 1.
-- This helps to normalize the output and is a common choice for neural networks.
local function tanh(x)
    return math.tanh(x)
end

-- Constructor function to create a new neural network.
-- This is where the "brain" of a creature is built.
function Network.new(inputCount, hiddenLayers, neuronsPerHiddenLayer, outputCount)
    -- Create a new network object (a table).
    local network = setmetatable({}, Network)

    -- This table will hold all the layers of the network.
    network.layers = {}

    -- || Create the first hidden layer ||
    -- This layer is special because it connects to the input neurons.
    local firstHiddenLayer = {}
    -- Iterate through the number of neurons specified for the hidden layers.
    for i = 1, neuronsPerHiddenLayer do
        -- Each neuron is a table that holds its weights.
        firstHiddenLayer[i] = { weights = {} }
        -- Create a weight for each connection from the input neurons, plus one for the bias.
        -- The bias neuron is a special input that is always 1, allowing the network to shift the activation function.
        for j = 1, inputCount + 1 do
            -- Initialize each weight with a random value between -1 and 1.
            -- This random initialization is crucial for the network to learn effectively.
            firstHiddenLayer[i].weights[j] = (math.random() * 2) - 1
        end
    end
    -- Add the newly created layer to our network's layers.
    table.insert(network.layers, firstHiddenLayer)

    -- || Create the rest of the hidden layers ||
    -- These layers connect to the previous hidden layer.
    for i = 2, hiddenLayers do
        local hiddenLayer = {}
        -- Iterate through the number of neurons for this layer.
        for j = 1, neuronsPerHiddenLayer do
            -- Create a new neuron with a weights table.
            hiddenLayer[j] = { weights = {} }
            -- This time, the number of weights per neuron is determined by the number of neurons in the *previous* layer, plus the bias.
            for k = 1, neuronsPerHiddenLayer + 1 do
                -- Initialize weights with random values.
                hiddenLayer[j].weights[k] = (math.random() * 2) - 1
            end
        end
        -- Add this layer to the network.
        table.insert(network.layers, hiddenLayer)
    end

    -- || Create the output layer ||
    -- This is the final layer that will determine the creature's actions.
    local outputLayer = {}
    -- Iterate through the number of output neurons.
    for i = 1, outputCount do
        -- Create a new neuron with a weights table.
        outputLayer[i] = { weights = {} }
        -- The number of weights for an output neuron is determined by the number of neurons in the last hidden layer, plus the bias.
        for j = 1, neuronsPerHiddenLayer + 1 do
            -- Initialize weights with random values.
            outputLayer[i].weights[j] = (math.random() * 2) - 1
        end
    end
    -- Add the output layer to the network.
    table.insert(network.layers, outputLayer)

    -- Return the fully constructed network.
    return network
end

-- This function processes the inputs through the network to get the outputs.
-- It's the "thinking" part of the brain.
-- This function now returns two values:
-- 1. The final outputs of the network.
-- 2. The outputs of the last hidden layer (which are the inputs to the final output layer).
function Network:feedForward(inputs)
    -- Start with the initial inputs provided to the function.
    local currentInputs = inputs
    -- This variable will store the inputs to the final layer, which we need for reinforcement learning.
    local hiddenOutputs = {}

    -- Iterate through each layer of the network.
    for i, layer in ipairs(self.layers) do
        -- This table will store the outputs of the current layer's neurons.
        local newOutputs = {}

        -- If this is the last layer, we store the `currentInputs` as our `hiddenOutputs`.
        if i == #self.layers then
            hiddenOutputs = currentInputs
        end

        -- Iterate through each neuron in the current layer.
        for j, neuron in ipairs(layer) do
            -- Initialize the weighted sum for this neuron.
            local sum = 0

            -- Iterate through each weight in the neuron.
            for k, weight in ipairs(neuron.weights) do
                -- Check if this is the bias weight.
                if k == #neuron.weights then
                    -- The bias is a constant value (usually 1) that is multiplied by the last weight.
                    -- It helps the neuron to fire even if all other inputs are zero.
                    sum = sum + (1 * weight)
                else
                    -- Multiply the input from the previous layer by the corresponding weight and add it to the sum.
                    sum = sum + (currentInputs[k] * weight)
                end
            end

            -- Run the sum through the activation function (tanh) to get the neuron's final output.
            -- This squashes the value to be between -1 and 1.
            newOutputs[j] = tanh(sum)
        end

        -- The outputs of this layer become the inputs for the next layer.
        currentInputs = newOutputs
    end

    -- The final set of inputs after the last layer is the network's output.
    return currentInputs, hiddenOutputs
end

-- This function creates a deep copy of the neural network.
-- This is essential for reproduction, so the offspring gets a copy of the parent's "brain"
-- without them both sharing the exact same brain.
function Network:clone()
    -- Create a new, empty network object.
    local newNetwork = setmetatable({}, Network)
    -- Create the table to hold the layers.
    newNetwork.layers = {}

    -- Iterate through each layer of the original network.
    for i, layer in ipairs(self.layers) do
        -- Create a new table for the new layer.
        local newLayer = {}
        -- Iterate through each neuron in the original layer.
        for j, neuron in ipairs(layer) do
            -- Create a new table for the new neuron.
            local newNeuron = { weights = {} }
            -- Iterate through each weight in the original neuron.
            for k, weight in ipairs(neuron.weights) do
                -- Copy the weight value to the new neuron.
                newNeuron.weights[k] = weight
            end
            -- Add the new neuron to the new layer.
            newLayer[j] = newNeuron
        end
        -- Add the new layer to the new network.
        table.insert(newNetwork.layers, newLayer)
    end

    -- Return the complete deep copy of the network.
    return newNetwork
end

-- This function applies random mutations to the network's weights.
-- This is the "evolution" part of the genetic algorithm.
function Network:mutate(mutationRate, mutationAmount)
    -- Iterate through each layer in the network.
    for i, layer in ipairs(self.layers) do
        -- Iterate through each neuron in the layer.
        for j, neuron in ipairs(layer) do
            -- Iterate through each weight in the neuron.
            for k, weight in ipairs(neuron.weights) do
                -- Check if a mutation should occur based on the mutation rate.
                if math.random() < mutationRate then
                    -- If so, add a random value to the existing weight.
                    -- The random value is between -mutationAmount and +mutationAmount.
                    neuron.weights[k] = weight + ((math.random() * 2 - 1) * mutationAmount)
                end
            end
        end
    end
end

-- This function adjusts the network's weights based on a reward or punishment.
-- This is the "lifetime learning" part of the system.
function Network:reinforce(lastHiddenOutputs, lastOutputs, reward)
    -- Calculate the error for each output neuron.
    -- This is the difference between what the network did (lastOutputs) and what it should have done to get the reward.
    -- For this simple model, we'll say that a positive reward reinforces the last action, and a negative one discourages it.
    local errors = {}
    for i, output in ipairs(lastOutputs) do
        -- The "target" is the current output, pushed slightly up or down by the reward.
        -- We clamp the target to be within the -1 to 1 range of the tanh function.
        local target = math.clamp(output + (reward * Configuration.Evolution.LearningRate), -1, 1)
        -- The error is the difference between the target and the actual output.
        errors[i] = target - output
    end

    -- To adjust the weights of the hidden layers, we need to propagate the error backward.
    -- Since this is a very complex process (backpropagation), we will use a simplified approach
    -- for this example: we will adjust the weights of the *final output layer* only.
    -- This is not as powerful as full backpropagation but is much simpler to implement and still provides learning.

    -- Get the last layer of the network.
    local outputLayer = self.layers[#self.layers]
    -- Iterate through each neuron in the output layer.
    for i, neuron in ipairs(outputLayer) do
        -- Iterate through each weight connected to this neuron.
        for j, weight in ipairs(neuron.weights) do
            -- The adjustment is based on the error of this neuron, the input that fed into it from the hidden layer, and the learning rate.
            local adjustment = errors[i] * (j == #neuron.weights and 1 or lastHiddenOutputs[j]) * Configuration.Evolution.LearningRate
            -- Apply the adjustment to the weight.
            neuron.weights[j] = weight + adjustment
        end
    end
end

--[==================================================================================================================[
    -- || ACTIONS ||
    -- This section defines the actions a creature can take.
    -- The neural network's output neurons will map to these actions.
    -- To add a new action:
    -- 1. Increase the 'OutputNeurons' count in the Configuration table.
    -- 2. Add a new entry in this Actions table with the corresponding index.
    -- 3. The function will receive the creature performing the action and the intensity from the neuron (-1 to 1).
--]==================================================================================================================]--

local Actions = {
    -- Action 1: Move Forward/Backward
    [1] = function(creature, intensity)
        -- This is where you would put your game-specific code to move the creature.
        -- 'intensity' will be between -1 (move backward) and 1 (move forward).
        print(string.format("Creature %s is moving with intensity %.2f", tostring(creature), intensity))
    end,

    -- Action 2: Turn Left/Right
    [2] = function(creature, intensity)
        -- This is where you would put your game-specific code to turn the creature.
        -- 'intensity' will be between -1 (turn left) and 1 (turn right).
        print(string.format("Creature %s is turning with intensity %.2f", tostring(creature), intensity))
    end,

    -- Action 3: Eat
    [3] = function(creature, intensity)
        -- The action is only triggered if the neuron's output is high (e.g., > 0.5).
        if intensity > 0.5 then
            -- This is where you would put your game-specific code for eating.
            print(string.format("Creature %s is attempting to eat.", tostring(creature)))
            -- For now, let's just modify the creature's health as a placeholder.
            creature.health = math.min(1.0, creature.health + Configuration.Creature.EatHealthGain)
        end
    end,

    -- Action 4: Attack
    [4] = function(creature, intensity)
        -- The action is only triggered if the neuron's output is high.
        if intensity > 0.5 then
            -- This is where you would put your game-specific code for attacking.
            print(string.format("Creature %s is attempting to attack.", tostring(creature)))
        end
    end,

    -- Action 5: Reproduce
    [5] = function(creature, intensity)
        -- The action is only triggered if the neuron's output is high and the creature meets the health threshold.
        if intensity > 0.5 and creature.health >= Configuration.Evolution.ReproductionHealthThreshold then
            -- This is where you would put your game-specific code for reproduction.
            print(string.format("Creature %s is attempting to reproduce.", tostring(creature)))
        end
    end,
}

--[==================================================================================================================[
    -- || CREATURE ||
    -- This section defines the creature object itself.
    -- It brings together the neural network "brain" and the creature's "body" (its state).
--]==================================================================================================================]--

local Creature = {} -- Create the main table that will hold all creature-related functions.
Creature.__index = Creature -- Set the metatable's __index for object-oriented-style programming.

-- Constructor function to create a new creature.
function Creature.new()
    -- Create a new creature object (a table).
    local creature = setmetatable({}, Creature)

    -- Create a new neural network "brain" for the creature using the settings from the Configuration table.
    creature.brain = Network.new(
        Configuration.Network.InputNeurons,
        Configuration.Network.HiddenLayers,
        Configuration.Network.NeuronsPerHiddenLayer,
        Configuration.Network.OutputNeurons
    )

    -- Set the creature's initial health from the configuration.
    creature.health = Configuration.Creature.InitialHealth
    -- Set the creature's initial hunger from the configuration.
    creature.hunger = Configuration.Creature.InitialHunger

    -- Assign the default personality traits from the configuration.
    -- A deep copy is made to ensure that each creature's traits are independent.
    creature.traits = {}
    for trait, value in pairs(Configuration.Creature.DefaultTraits) do
        creature.traits[trait] = value
    end

    -- Return the fully constructed creature.
    return creature
end

-- This function represents a single "tick" or "frame" of the creature's life.
-- It's where the creature senses its environment, thinks with its brain, and performs an action.
function Creature:update()
    -- || 1. SENSE ||
    -- Gather all the sensory inputs for the neural network into a numerically indexed array.
    -- This format is required by the feedForward function.
    -- In a real game, you would replace these placeholders with actual data from the game world.
    local senses = {
        -- Input 1: Example distance to the nearest food object. For now, a random value.
        math.random(),
        -- Input 2: Example distance to the nearest threat. For now, a random value.
        math.random(),
        -- Input 3: Example distance to the nearest other creature. For now, a random value.
        math.random(),
        -- Input 4: The creature's current health.
        self.health,
        -- Input 5: The creature's current hunger level.
        self.hunger,
        -- Input 6: The creature's aggression trait.
        self.traits.Aggression,
        -- Input 7: The creature's fearfulness trait.
        self.traits.Fearfulness,
        -- Input 8: The creature's speed trait.
        self.traits.Speed,
    }

    -- || 2. THINK ||
    -- Feed the sensory data into the neural network to get the action outputs.
    local brainOutput, hiddenOutputs = self.brain:feedForward(senses)

    -- Store the inputs and outputs from this tick so they can be used for reinforcement learning.
    self.lastSenses = senses
    self.lastBrainOutput = brainOutput
    self.lastHiddenOutputs = hiddenOutputs -- Store the inputs to the final layer.

    -- || 3. ACT ||
    -- Iterate through the brain's output neurons and trigger the corresponding actions.
    for i, outputValue in ipairs(brainOutput) do
        -- Find the action that corresponds to the current neuron index.
        local action = Actions[i]
        -- If an action is found, execute it.
        if action then
            -- Pass the creature itself and the neuron's output value (intensity) to the action function.
            action(self, outputValue)
        end
    end

    -- || 4. LEARN & LIVE ||
    -- This is where the creature learns from the consequences of its actions.
    local reward = 0 -- Start with a neutral reward.

    -- Check for positive/negative outcomes based on the current state.
    -- Example: If health went up, it's a positive reward. If it went down, it's a punishment.
    -- A more robust system would check *why* health changed (e.g., did it eat, or was it attacked?).
    -- For this example, we'll give a reward if health is high and hunger is low.
    if self.health > 0.8 and self.hunger < 0.2 then
        reward = reward + Configuration.Creature.Rewards.AteWhenHungry
    end
    if self.hunger >= 1.0 then
        reward = reward + Configuration.Creature.Rewards.Starving
    end

    -- If a reward or punishment occurred, have the brain learn from it.
    if reward ~= 0 then
        self.brain:reinforce(self.lastHiddenOutputs, self.lastBrainOutput, reward)
        print(string.format("Creature %s learned with a reward of %.2f", tostring(self), reward))
    end

    -- Update the creature's internal state over time.
    -- Increase hunger based on the configured hunger rate.
    self.hunger = math.min(1.0, self.hunger + Configuration.Creature.HungerRate)
    -- If a creature is starving, it starts to lose health.
    if self.hunger >= 1.0 then
        self.health = self.health - (Configuration.Creature.HungerRate * 0.5) -- Lose health half as fast as hunger increases
    end
end

--[==================================================================================================================[
    -- || EXAMPLE USAGE ||
    -- This section demonstrates how to use the code above to create and run a creature.
    -- You can replace this with your own game loop.
--]==================================================================================================================]--

-- Create a new creature.
local myCreature = Creature.new()
print("A new creature has been born!")

-- Simulate a simple game loop that runs for 10 "ticks" or "frames".
for i = 1, 10 do
    print(string.format("\n--- Tick %d ---", i))
    print(string.format("Health: %.2f, Hunger: %.2f", myCreature.health, myCreature.hunger))

    -- Run the creature's update cycle.
    myCreature:update()
end

print("\nSimulation finished.")

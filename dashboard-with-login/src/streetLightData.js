export const INITIAL_LIGHTS = [
    {
        id: '#90',
        location: 'Nizamabad',
        streetNo: 'Street-43',
        status: 'OFF',
        fault: false,
        faultType: 'None',
    },
    {
        id: '#91',
        location: 'Nizamabad',
        streetNo: 'Street-43',
        status: 'ON',
        fault: false,
        faultType: 'None',
    },
    {
        id: '#92',
        location: 'Nizamabad',
        streetNo: 'Street-44',
        status: 'OFF',
        fault: false,
        faultType: 'None',
    },
    {
        id: '#93',
        location: 'Nizamabad',
        streetNo: 'Subhash Nagar',
        status: 'ON',
        fault: false,
        faultType: 'None',
    },
    {
        id: '#94',
        location: 'Nizamabad',
        streetNo: 'Vinayak Nagar',
        status: 'OFF',
        fault: false,
        faultType: 'None',
    },
];

export const INITIAL_COMPLAINTS = [
    {
        id: 'CMP-101',
        lightNo: '#90',
        location: 'Nizamabad, Street-43',
        text: 'Light #90 not working properly at night.',
        status: 'Pending Admin Review',
        assignedTo: '',
        technicianNote: '',
    },
];